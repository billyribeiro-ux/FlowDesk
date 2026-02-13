use axum::{
    extract::State,
    http::{header::SET_COOKIE, HeaderMap, StatusCode},
    Json,
};
use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::{
    error::ApiError,
    middleware::auth::{generate_access_token, AuthUser},
    state::AppState,
};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct RegisterRequest {
    pub name: String,
    pub email: String,
    pub password: String,
    pub org_name: String,
}

#[derive(Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Deserialize)]
pub struct MagicLinkRequest {
    pub email: String,
}

#[derive(Deserialize)]
pub struct VerifyMagicLinkRequest {
    pub token: String,
}

#[derive(Deserialize)]
pub struct RefreshRequest {
    pub refresh_token: Option<String>,
}

#[derive(Serialize)]
pub struct AuthResponse {
    pub user: UserResponse,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub organization: Option<OrganizationResponse>,
    pub access_token: String,
    pub refresh_token: String,
}

#[derive(Serialize)]
pub struct UserResponse {
    pub id: Uuid,
    pub email: String,
    pub name: String,
    pub role: String,
    pub avatar_url: Option<String>,
    pub timezone: String,
}

#[derive(Serialize)]
pub struct OrganizationResponse {
    pub id: Uuid,
    pub name: String,
    pub slug: String,
    pub plan_tier: String,
}

#[derive(Serialize)]
pub struct MessageResponse {
    pub message: String,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn register(
    State(state): State<AppState>,
    Json(body): Json<RegisterRequest>,
) -> Result<(StatusCode, HeaderMap, Json<AuthResponse>), ApiError> {
    // Validate
    if body.name.trim().is_empty() {
        return Err(ApiError::validation("Name is required"));
    }
    if body.email.trim().is_empty() || !body.email.contains('@') {
        return Err(ApiError::validation("Valid email is required"));
    }
    if body.password.len() < 8 {
        return Err(ApiError::validation("Password must be at least 8 characters"));
    }
    if body.org_name.trim().is_empty() {
        return Err(ApiError::validation("Organization name is required"));
    }

    // Check email uniqueness
    let existing = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM users WHERE email = $1")
        .bind(&body.email)
        .fetch_one(&state.db)
        .await?;

    if existing > 0 {
        return Err(ApiError::email_exists());
    }

    // Hash password with Argon2id
    let password_hash = hash_password(&body.password)?;

    // Generate org slug
    let slug = generate_slug(&body.org_name, &state.db).await?;

    // Create org + user in transaction
    let mut tx = state.db.begin().await.map_err(|e| {
        tracing::error!("Failed to begin transaction: {:?}", e);
        ApiError::internal("Database error")
    })?;

    let org_id = Uuid::new_v4();
    let user_id = Uuid::new_v4();

    sqlx::query(
        "INSERT INTO organizations (id, name, slug) VALUES ($1, $2, $3)"
    )
    .bind(org_id)
    .bind(&body.org_name)
    .bind(&slug)
    .execute(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!("Failed to create organization: {:?}", e);
        ApiError::internal("Failed to create organization")
    })?;

    sqlx::query(
        "INSERT INTO users (id, organization_id, email, name, password_hash, role) VALUES ($1, $2, $3, $4, $5, 'owner')"
    )
    .bind(user_id)
    .bind(org_id)
    .bind(&body.email)
    .bind(&body.name)
    .bind(&password_hash)
    .execute(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!("Failed to create user: {:?}", e);
        ApiError::internal("Failed to create user")
    })?;

    tx.commit().await.map_err(|e| {
        tracing::error!("Failed to commit transaction: {:?}", e);
        ApiError::internal("Database error")
    })?;

    // Generate tokens
    let access_token = generate_access_token(
        &state.config.jwt_secret,
        &user_id,
        &org_id,
        "owner",
        state.config.jwt_access_expiry_seconds,
    )?;

    let refresh_token = generate_refresh_token();
    store_refresh_token(
        &state,
        &refresh_token,
        &user_id,
        &org_id,
    )
    .await?;

    let mut headers = HeaderMap::new();
    headers.insert(
        SET_COOKIE,
        build_refresh_cookie(&refresh_token, state.config.is_production())
            .parse()
            .unwrap(),
    );

    Ok((
        StatusCode::CREATED,
        headers,
        Json(AuthResponse {
            user: UserResponse {
                id: user_id,
                email: body.email,
                name: body.name,
                role: "owner".to_string(),
                avatar_url: None,
                timezone: "America/New_York".to_string(),
            },
            organization: Some(OrganizationResponse {
                id: org_id,
                name: body.org_name,
                slug,
                plan_tier: "free".to_string(),
            }),
            access_token,
            refresh_token,
        }),
    ))
}

pub async fn login(
    State(state): State<AppState>,
    Json(body): Json<LoginRequest>,
) -> Result<(HeaderMap, Json<AuthResponse>), ApiError> {
    // Find user by email
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT u.id, u.organization_id, u.email, u.name, u.role::text as role, u.password_hash, u.avatar_url, u.timezone, o.name as org_name, o.slug as org_slug, o.plan_tier::text as plan_tier FROM users u JOIN organizations o ON o.id = u.organization_id WHERE u.email = $1"
    )
    .bind(&body.email)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(ApiError::invalid_credentials)?;

    // Verify password
    let password_hash = row.password_hash.as_deref().ok_or_else(ApiError::invalid_credentials)?;
    verify_password(&body.password, password_hash)?;

    // Generate tokens
    let access_token = generate_access_token(
        &state.config.jwt_secret,
        &row.id,
        &row.organization_id,
        &row.role,
        state.config.jwt_access_expiry_seconds,
    )?;

    let refresh_token = generate_refresh_token();
    store_refresh_token(&state, &refresh_token, &row.id, &row.organization_id).await?;

    // Update last_seen_at
    let _ = sqlx::query("UPDATE users SET last_seen_at = now() WHERE id = $1")
        .bind(row.id)
        .execute(&state.db)
        .await;

    let mut headers = HeaderMap::new();
    headers.insert(
        SET_COOKIE,
        build_refresh_cookie(&refresh_token, state.config.is_production())
            .parse()
            .unwrap(),
    );

    Ok((
        headers,
        Json(AuthResponse {
            user: UserResponse {
                id: row.id,
                email: row.email,
                name: row.name,
                role: row.role.clone(),
                avatar_url: row.avatar_url,
                timezone: row.timezone,
            },
            organization: Some(OrganizationResponse {
                id: row.organization_id,
                name: row.org_name,
                slug: row.org_slug,
                plan_tier: row.plan_tier,
            }),
            access_token,
            refresh_token,
        }),
    ))
}

pub async fn request_magic_link(
    State(state): State<AppState>,
    Json(body): Json<MagicLinkRequest>,
) -> Result<Json<MessageResponse>, ApiError> {
    // Always return 200 to prevent email enumeration
    let raw_token = generate_refresh_token(); // 64-char random token
    let hash = hex::encode(Sha256::digest(raw_token.as_bytes()));

    let mut conn = state.redis.clone();
    let _: () = conn
        .set_ex(format!("magic:{hash}"), &body.email, 900) // 15 min TTL
        .await?;

    // TODO: Send email via Resend with magic link URL
    // let magic_url = format!("{}/magic-link?token={}", state.config.app_url, raw_token);
    tracing::info!("Magic link token for {}: {}", body.email, raw_token);

    Ok(Json(MessageResponse {
        message: "Magic link sent".to_string(),
    }))
}

pub async fn verify_magic_link(
    State(state): State<AppState>,
    Json(body): Json<VerifyMagicLinkRequest>,
) -> Result<(HeaderMap, Json<AuthResponse>), ApiError> {
    let hash = hex::encode(Sha256::digest(body.token.as_bytes()));

    let mut conn = state.redis.clone();
    let email: Option<String> = conn.get(format!("magic:{hash}")).await?;

    let email = email.ok_or_else(|| {
        ApiError::new(
            StatusCode::UNAUTHORIZED,
            "INVALID_OR_EXPIRED_TOKEN",
            "Magic link is invalid or has expired",
        )
    })?;

    // Delete the token (one-time use)
    let _: () = conn.del(format!("magic:{hash}")).await?;

    // Find or create user
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT u.id, u.organization_id, u.email, u.name, u.role::text as role, u.password_hash, u.avatar_url, u.timezone, o.name as org_name, o.slug as org_slug, o.plan_tier::text as plan_tier FROM users u JOIN organizations o ON o.id = u.organization_id WHERE u.email = $1"
    )
    .bind(&email)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("User"))?;

    let access_token = generate_access_token(
        &state.config.jwt_secret,
        &row.id,
        &row.organization_id,
        &row.role,
        state.config.jwt_access_expiry_seconds,
    )?;

    let refresh_token = generate_refresh_token();
    store_refresh_token(&state, &refresh_token, &row.id, &row.organization_id).await?;

    let mut headers = HeaderMap::new();
    headers.insert(
        SET_COOKIE,
        build_refresh_cookie(&refresh_token, state.config.is_production())
            .parse()
            .unwrap(),
    );

    Ok((
        headers,
        Json(AuthResponse {
            user: UserResponse {
                id: row.id,
                email: row.email,
                name: row.name,
                role: row.role.clone(),
                avatar_url: row.avatar_url,
                timezone: row.timezone,
            },
            organization: Some(OrganizationResponse {
                id: row.organization_id,
                name: row.org_name,
                slug: row.org_slug,
                plan_tier: row.plan_tier,
            }),
            access_token,
            refresh_token,
        }),
    ))
}

pub async fn refresh(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<(HeaderMap, Json<serde_json::Value>), ApiError> {
    // Extract refresh token from cookie
    let cookie_header = headers
        .get("cookie")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");

    let refresh_token = cookie_header
        .split(';')
        .find_map(|c| {
            let c = c.trim();
            c.strip_prefix("flowdesk_refresh_token=")
        })
        .ok_or_else(|| {
            ApiError::new(
                StatusCode::UNAUTHORIZED,
                "INVALID_REFRESH_TOKEN",
                "Missing refresh token",
            )
        })?;

    let hash = hex::encode(Sha256::digest(refresh_token.as_bytes()));

    let mut conn = state.redis.clone();
    let stored: Option<String> = conn.get(format!("refresh:{hash}")).await?;

    let stored = stored.ok_or_else(|| {
        ApiError::new(
            StatusCode::UNAUTHORIZED,
            "INVALID_REFRESH_TOKEN",
            "Invalid or expired refresh token",
        )
    })?;

    // Delete old refresh token
    let _: () = conn.del(format!("refresh:{hash}")).await?;

    // Parse stored data (user_id:org_id)
    let parts: Vec<&str> = stored.split(':').collect();
    if parts.len() != 2 {
        return Err(ApiError::invalid_token());
    }

    let user_id = Uuid::parse_str(parts[0]).map_err(|_| ApiError::invalid_token())?;
    let org_id = Uuid::parse_str(parts[1]).map_err(|_| ApiError::invalid_token())?;

    // Get current role
    let role: String = sqlx::query_scalar("SELECT role::text FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| ApiError::not_found("User"))?;

    // Generate new tokens
    let new_access_token = generate_access_token(
        &state.config.jwt_secret,
        &user_id,
        &org_id,
        &role,
        state.config.jwt_access_expiry_seconds,
    )?;

    let new_refresh_token = generate_refresh_token();
    store_refresh_token(&state, &new_refresh_token, &user_id, &org_id).await?;

    let mut resp_headers = HeaderMap::new();
    resp_headers.insert(
        SET_COOKIE,
        build_refresh_cookie(&new_refresh_token, state.config.is_production())
            .parse()
            .unwrap(),
    );

    Ok((
        resp_headers,
        Json(serde_json::json!({
            "access_token": new_access_token,
            "refresh_token": new_refresh_token
        })),
    ))
}

pub async fn logout(
    State(state): State<AppState>,
    axum::Extension(auth_user): axum::Extension<AuthUser>,
) -> Result<(HeaderMap, Json<MessageResponse>), ApiError> {

    // Delete all refresh tokens for this user (simple approach)
    let mut conn = state.redis.clone();
    let pattern = format!("session:active:{}", auth_user.user_id);
    let _: () = conn.del(pattern).await.unwrap_or(());

    // Clear cookie
    let mut headers = HeaderMap::new();
    headers.insert(
        SET_COOKIE,
        "flowdesk_refresh_token=; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth/refresh; Max-Age=0"
            .parse()
            .unwrap(),
    );

    Ok((
        headers,
        Json(MessageResponse {
            message: "Logged out".to_string(),
        }),
    ))
}

// ── Helper types ────────────────────────────────────────────────

#[derive(sqlx::FromRow)]
struct UserRow {
    id: Uuid,
    organization_id: Uuid,
    email: String,
    name: String,
    role: String,
    password_hash: Option<String>,
    avatar_url: Option<String>,
    timezone: String,
    org_name: String,
    org_slug: String,
    plan_tier: String,
}

// ── Helper functions ────────────────────────────────────────────

fn hash_password(password: &str) -> Result<String, ApiError> {
    use argon2::{
        password_hash::{rand_core::OsRng, PasswordHasher, SaltString},
        Argon2, Params,
    };

    let params = Params::new(19456, 2, 1, None).map_err(|e| {
        tracing::error!("Argon2 params error: {:?}", e);
        ApiError::internal("Password hashing failed")
    })?;

    let argon2 = Argon2::new(argon2::Algorithm::Argon2id, argon2::Version::V0x13, params);
    let salt = SaltString::generate(&mut OsRng);

    argon2
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| {
            tracing::error!("Password hash error: {:?}", e);
            ApiError::internal("Password hashing failed")
        })
}

fn verify_password(password: &str, hash: &str) -> Result<(), ApiError> {
    use argon2::{
        password_hash::{PasswordHash, PasswordVerifier},
        Argon2,
    };

    let parsed_hash = PasswordHash::new(hash).map_err(|_| ApiError::invalid_credentials())?;

    Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .map_err(|_| ApiError::invalid_credentials())
}

fn generate_refresh_token() -> String {
    use rand::Rng;
    let mut rng = rand::thread_rng();
    let bytes: Vec<u8> = (0..32).map(|_| rng.gen::<u8>()).collect();
    hex::encode(bytes)
}

async fn store_refresh_token(
    state: &AppState,
    token: &str,
    user_id: &Uuid,
    org_id: &Uuid,
) -> Result<(), ApiError> {
    let hash = hex::encode(Sha256::digest(token.as_bytes()));
    let value = format!("{user_id}:{org_id}");

    let mut conn = state.redis.clone();
    let _: () = conn
        .set_ex(
            format!("refresh:{hash}"),
            &value,
            state.config.jwt_refresh_expiry_seconds as u64,
        )
        .await?;

    // Track active session
    let _: () = conn
        .sadd(format!("session:active:{user_id}"), &hash)
        .await
        .unwrap_or(());

    Ok(())
}

fn build_refresh_cookie(token: &str, secure: bool) -> String {
    let secure_flag = if secure { "; Secure" } else { "" };
    format!(
        "flowdesk_refresh_token={token}; HttpOnly{secure_flag}; SameSite=Lax; Path=/api/v1/auth/refresh; Max-Age=604800"
    )
}

async fn generate_slug(name: &str, db: &sqlx::PgPool) -> Result<String, ApiError> {
    let base_slug: String = name
        .to_lowercase()
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { '-' })
        .collect::<String>()
        .split('-')
        .filter(|s| !s.is_empty())
        .collect::<Vec<_>>()
        .join("-");

    let base_slug = if base_slug.is_empty() {
        "org".to_string()
    } else {
        base_slug[..base_slug.len().min(55)].to_string()
    };

    // Check if slug is taken
    let exists: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM organizations WHERE slug = $1")
            .bind(&base_slug)
            .fetch_one(db)
            .await?;

    if exists == 0 {
        return Ok(base_slug);
    }

    // Append random suffix
    use rand::Rng;
    let suffix: u16 = rand::thread_rng().gen_range(1000..9999);
    Ok(format!("{base_slug}-{suffix}"))
}
