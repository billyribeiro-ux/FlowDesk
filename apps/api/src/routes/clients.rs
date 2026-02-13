use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct ListClientsQuery {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub search: Option<String>,
    pub tags: Option<String>,
}

#[derive(Deserialize)]
pub struct CreateClientRequest {
    pub name: String,
    pub email: String,
    pub company_name: Option<String>,
    pub phone: Option<String>,
    pub tags: Option<Vec<String>>,
    pub custom_fields: Option<serde_json::Value>,
}

#[derive(Deserialize)]
pub struct UpdateClientRequest {
    pub name: Option<String>,
    pub email: Option<String>,
    pub company_name: Option<String>,
    pub phone: Option<String>,
    pub avatar_url: Option<String>,
    pub portal_access: Option<bool>,
    pub tags: Option<Vec<String>>,
    pub custom_fields: Option<serde_json::Value>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct ClientResponse {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub name: String,
    pub email: String,
    pub company_name: Option<String>,
    pub phone: Option<String>,
    pub avatar_url: Option<String>,
    pub portal_access: bool,
    pub tags: Vec<String>,
    pub custom_fields: serde_json::Value,
    pub health_score: Option<i32>,
    pub total_revenue: rust_decimal::Decimal,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub updated_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Serialize)]
pub struct PaginatedResponse<T: Serialize> {
    pub data: Vec<T>,
    pub pagination: PaginationMeta,
}

#[derive(Serialize)]
pub struct PaginationMeta {
    pub page: i64,
    pub page_size: i64,
    pub total: i64,
    pub total_pages: i64,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn list_clients(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<ListClientsQuery>,
) -> Result<Json<PaginatedResponse<ClientResponse>>, ApiError> {

    let page = params.page.unwrap_or(1).max(1);
    let page_size = params.page_size.unwrap_or(20).clamp(1, 100);
    let offset = (page - 1) * page_size;

    let search_filter = params
        .search
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(|s| format!("%{s}%"));

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM clients WHERE organization_id = $1 AND ($2::text IS NULL OR name ILIKE $2 OR email ILIKE $2)"
    )
    .bind(auth_user.org_id)
    .bind(&search_filter)
    .fetch_one(&state.db)
    .await?;

    let clients = sqlx::query_as::<_, ClientResponse>(
        "SELECT id, organization_id, name, email, company_name, phone, avatar_url, portal_access, tags, custom_fields, health_score, total_revenue, created_at, updated_at FROM clients WHERE organization_id = $1 AND ($2::text IS NULL OR name ILIKE $2 OR email ILIKE $2) ORDER BY created_at DESC LIMIT $3 OFFSET $4"
    )
    .bind(auth_user.org_id)
    .bind(&search_filter)
    .bind(page_size)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(PaginatedResponse {
        data: clients,
        pagination: PaginationMeta {
            page,
            page_size,
            total,
            total_pages: (total as f64 / page_size as f64).ceil() as i64,
        },
    }))
}

pub async fn create_client(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<CreateClientRequest>,
) -> Result<(StatusCode, Json<ClientResponse>), ApiError> {

    // Validate
    if body.name.trim().is_empty() {
        return Err(ApiError::validation("Client name is required"));
    }
    if body.email.trim().is_empty() || !body.email.contains('@') {
        return Err(ApiError::validation("Valid email is required"));
    }

    // Check email uniqueness within org
    let existing: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM clients WHERE organization_id = $1 AND email = $2",
    )
    .bind(auth_user.org_id)
    .bind(&body.email)
    .fetch_one(&state.db)
    .await?;

    if existing > 0 {
        return Err(ApiError::client_email_exists());
    }

    let tags = body.tags.unwrap_or_default();
    let custom_fields = body.custom_fields.unwrap_or(serde_json::json!({}));

    let client = sqlx::query_as::<_, ClientResponse>(
        "INSERT INTO clients (organization_id, name, email, company_name, phone, tags, custom_fields) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, organization_id, name, email, company_name, phone, avatar_url, portal_access, tags, custom_fields, health_score, total_revenue, created_at, updated_at"
    )
    .bind(auth_user.org_id)
    .bind(&body.name)
    .bind(&body.email)
    .bind(&body.company_name)
    .bind(&body.phone)
    .bind(&tags)
    .bind(&custom_fields)
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(client)))
}

pub async fn get_client(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<ClientResponse>, ApiError> {

    let client = sqlx::query_as::<_, ClientResponse>(
        "SELECT id, organization_id, name, email, company_name, phone, avatar_url, portal_access, tags, custom_fields, health_score, total_revenue, created_at, updated_at FROM clients WHERE id = $1 AND organization_id = $2"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Client"))?;

    Ok(Json(client))
}

pub async fn update_client(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateClientRequest>,
) -> Result<Json<ClientResponse>, ApiError> {

    // Verify client exists and belongs to org
    let existing = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM clients WHERE id = $1 AND organization_id = $2",
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if existing == 0 {
        return Err(ApiError::not_found("Client"));
    }

    // Check email uniqueness if email is being updated
    if let Some(ref email) = body.email {
        let email_taken: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM clients WHERE organization_id = $1 AND email = $2 AND id != $3",
        )
        .bind(auth_user.org_id)
        .bind(email)
        .bind(id)
        .fetch_one(&state.db)
        .await?;

        if email_taken > 0 {
            return Err(ApiError::client_email_exists());
        }
    }

    let client = sqlx::query_as::<_, ClientResponse>(
        "UPDATE clients SET name = COALESCE($3, name), email = COALESCE($4, email), company_name = COALESCE($5, company_name), phone = COALESCE($6, phone), avatar_url = COALESCE($7, avatar_url), portal_access = COALESCE($8, portal_access), tags = COALESCE($9, tags), custom_fields = COALESCE($10, custom_fields) WHERE id = $1 AND organization_id = $2 RETURNING id, organization_id, name, email, company_name, phone, avatar_url, portal_access, tags, custom_fields, health_score, total_revenue, created_at, updated_at"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .bind(&body.name)
    .bind(&body.email)
    .bind(&body.company_name)
    .bind(&body.phone)
    .bind(&body.avatar_url)
    .bind(body.portal_access)
    .bind(&body.tags)
    .bind(&body.custom_fields)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(client))
}

pub async fn delete_client(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {

    // Only owner/admin can delete
    if auth_user.role != "owner" && auth_user.role != "admin" {
        return Err(ApiError::insufficient_permissions());
    }

    let result = sqlx::query("DELETE FROM clients WHERE id = $1 AND organization_id = $2")
        .bind(id)
        .bind(auth_user.org_id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(ApiError::not_found("Client"));
    }

    Ok(StatusCode::NO_CONTENT)
}
