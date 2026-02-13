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
pub struct ListProjectsQuery {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub status: Option<String>,
    pub client_id: Option<Uuid>,
    pub search: Option<String>,
}

#[derive(Deserialize)]
pub struct CreateProjectRequest {
    pub client_id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub project_type: Option<String>,
    pub budget_amount: Option<rust_decimal::Decimal>,
    pub budget_hours: Option<rust_decimal::Decimal>,
    pub start_date: Option<chrono::NaiveDate>,
    pub due_date: Option<chrono::NaiveDate>,
}

#[derive(Deserialize)]
pub struct UpdateProjectRequest {
    pub name: Option<String>,
    pub description: Option<String>,
    pub status: Option<String>,
    pub project_type: Option<String>,
    pub budget_amount: Option<rust_decimal::Decimal>,
    pub budget_hours: Option<rust_decimal::Decimal>,
    pub start_date: Option<chrono::NaiveDate>,
    pub due_date: Option<chrono::NaiveDate>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct ProjectResponse {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub client_id: Uuid,
    pub name: String,
    pub description: String,
    pub status: String,
    pub project_type: String,
    pub budget_amount: Option<rust_decimal::Decimal>,
    pub budget_hours: Option<rust_decimal::Decimal>,
    pub start_date: Option<chrono::NaiveDate>,
    pub due_date: Option<chrono::NaiveDate>,
    pub completed_at: Option<chrono::DateTime<chrono::Utc>>,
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

pub async fn list_projects(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<ListProjectsQuery>,
) -> Result<Json<PaginatedResponse<ProjectResponse>>, ApiError> {

    let page = params.page.unwrap_or(1).max(1);
    let page_size = params.page_size.unwrap_or(20).clamp(1, 100);
    let offset = (page - 1) * page_size;

    let search_filter = params
        .search
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(|s| format!("%{s}%"));

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM projects WHERE organization_id = $1 AND ($2::text IS NULL OR status::text = $2) AND ($3::uuid IS NULL OR client_id = $3) AND ($4::text IS NULL OR name ILIKE $4)"
    )
    .bind(auth_user.org_id)
    .bind(&params.status)
    .bind(params.client_id)
    .bind(&search_filter)
    .fetch_one(&state.db)
    .await?;

    let projects = sqlx::query_as::<_, ProjectResponse>(
        "SELECT id, organization_id, client_id, name, description, status::text as status, project_type::text as project_type, budget_amount, budget_hours, start_date, due_date, completed_at, created_at, updated_at FROM projects WHERE organization_id = $1 AND ($2::text IS NULL OR status::text = $2) AND ($3::uuid IS NULL OR client_id = $3) AND ($4::text IS NULL OR name ILIKE $4) ORDER BY created_at DESC LIMIT $5 OFFSET $6"
    )
    .bind(auth_user.org_id)
    .bind(&params.status)
    .bind(params.client_id)
    .bind(&search_filter)
    .bind(page_size)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(PaginatedResponse {
        data: projects,
        pagination: PaginationMeta {
            page,
            page_size,
            total,
            total_pages: (total as f64 / page_size as f64).ceil() as i64,
        },
    }))
}

pub async fn create_project(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<CreateProjectRequest>,
) -> Result<(StatusCode, Json<ProjectResponse>), ApiError> {

    // Validate
    if body.name.trim().is_empty() {
        return Err(ApiError::validation("Project name is required"));
    }

    // Verify client belongs to org
    let client_exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM clients WHERE id = $1 AND organization_id = $2",
    )
    .bind(body.client_id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if client_exists == 0 {
        return Err(ApiError::not_found("Client"));
    }

    let project_type = body.project_type.as_deref().unwrap_or("fixed");
    let description = body.description.as_deref().unwrap_or("");

    let project = sqlx::query_as::<_, ProjectResponse>(
        "INSERT INTO projects (organization_id, client_id, name, description, project_type, budget_amount, budget_hours, start_date, due_date) VALUES ($1, $2, $3, $4, $5::project_type, $6, $7, $8, $9) RETURNING id, organization_id, client_id, name, description, status::text as status, project_type::text as project_type, budget_amount, budget_hours, start_date, due_date, completed_at, created_at, updated_at"
    )
    .bind(auth_user.org_id)
    .bind(body.client_id)
    .bind(&body.name)
    .bind(description)
    .bind(project_type)
    .bind(body.budget_amount)
    .bind(body.budget_hours)
    .bind(body.start_date)
    .bind(body.due_date)
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(project)))
}

pub async fn get_project(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<ProjectResponse>, ApiError> {

    let project = sqlx::query_as::<_, ProjectResponse>(
        "SELECT id, organization_id, client_id, name, description, status::text as status, project_type::text as project_type, budget_amount, budget_hours, start_date, due_date, completed_at, created_at, updated_at FROM projects WHERE id = $1 AND organization_id = $2"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Project"))?;

    Ok(Json(project))
}

pub async fn update_project(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateProjectRequest>,
) -> Result<Json<ProjectResponse>, ApiError> {

    // Verify project exists
    let existing: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM projects WHERE id = $1 AND organization_id = $2",
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if existing == 0 {
        return Err(ApiError::not_found("Project"));
    }

    let project = sqlx::query_as::<_, ProjectResponse>(
        "UPDATE projects SET name = COALESCE($3, name), description = COALESCE($4, description), status = COALESCE($5::project_status, status), project_type = COALESCE($6::project_type, project_type), budget_amount = COALESCE($7, budget_amount), budget_hours = COALESCE($8, budget_hours), start_date = COALESCE($9, start_date), due_date = COALESCE($10, due_date) WHERE id = $1 AND organization_id = $2 RETURNING id, organization_id, client_id, name, description, status::text as status, project_type::text as project_type, budget_amount, budget_hours, start_date, due_date, completed_at, created_at, updated_at"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .bind(&body.name)
    .bind(&body.description)
    .bind(&body.status)
    .bind(&body.project_type)
    .bind(body.budget_amount)
    .bind(body.budget_hours)
    .bind(body.start_date)
    .bind(body.due_date)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(project))
}

pub async fn delete_project(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {

    // Only owner/admin can delete
    if auth_user.role != "owner" && auth_user.role != "admin" {
        return Err(ApiError::insufficient_permissions());
    }

    let result = sqlx::query("DELETE FROM projects WHERE id = $1 AND organization_id = $2")
        .bind(id)
        .bind(auth_user.org_id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(ApiError::not_found("Project"));
    }

    Ok(StatusCode::NO_CONTENT)
}
