use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};
use crate::routes::clients::{PaginatedResponse, PaginationMeta};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct ListTimeEntriesQuery {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub project_id: Option<Uuid>,
    pub start_date: Option<String>,
    pub end_date: Option<String>,
}

#[derive(Deserialize)]
pub struct CreateTimeEntryRequest {
    pub project_id: Uuid,
    pub task_id: Option<Uuid>,
    pub description: Option<String>,
    pub started_at: DateTime<Utc>,
    pub ended_at: Option<DateTime<Utc>>,
    pub is_billable: Option<bool>,
    pub hourly_rate: Option<rust_decimal::Decimal>,
}

#[derive(Deserialize)]
pub struct StartTimerRequest {
    pub project_id: Uuid,
    pub task_id: Option<Uuid>,
    pub description: Option<String>,
}

#[derive(Deserialize)]
pub struct UpdateTimeEntryRequest {
    pub description: Option<String>,
    pub started_at: Option<DateTime<Utc>>,
    pub ended_at: Option<DateTime<Utc>>,
    pub is_billable: Option<bool>,
    pub hourly_rate: Option<rust_decimal::Decimal>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct TimeEntryResponse {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub project_id: Uuid,
    pub task_id: Option<Uuid>,
    pub user_id: Uuid,
    pub description: Option<String>,
    pub started_at: DateTime<Utc>,
    pub ended_at: Option<DateTime<Utc>>,
    pub duration_seconds: Option<i32>,
    pub is_billable: bool,
    pub hourly_rate: rust_decimal::Decimal,
    pub created_at: DateTime<Utc>,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn list_time_entries(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<ListTimeEntriesQuery>,
) -> Result<Json<PaginatedResponse<TimeEntryResponse>>, ApiError> {
    let page = params.page.unwrap_or(1).max(1);
    let page_size = params.page_size.unwrap_or(25).clamp(1, 100);
    let offset = (page - 1) * page_size;

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM time_entries WHERE organization_id = $1 AND ($2::uuid IS NULL OR project_id = $2) AND ($3::text IS NULL OR started_at >= $3::timestamptz) AND ($4::text IS NULL OR started_at <= $4::timestamptz)"
    )
    .bind(auth_user.org_id)
    .bind(params.project_id)
    .bind(&params.start_date)
    .bind(&params.end_date)
    .fetch_one(&state.db)
    .await?;

    let entries = sqlx::query_as::<_, TimeEntryResponse>(
        "SELECT id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at FROM time_entries WHERE organization_id = $1 AND ($2::uuid IS NULL OR project_id = $2) AND ($3::text IS NULL OR started_at >= $3::timestamptz) AND ($4::text IS NULL OR started_at <= $4::timestamptz) ORDER BY started_at DESC LIMIT $5 OFFSET $6"
    )
    .bind(auth_user.org_id)
    .bind(params.project_id)
    .bind(&params.start_date)
    .bind(&params.end_date)
    .bind(page_size)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(PaginatedResponse {
        data: entries,
        pagination: PaginationMeta {
            page,
            page_size,
            total,
            total_pages: (total as f64 / page_size as f64).ceil() as i64,
        },
    }))
}

pub async fn create_time_entry(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<CreateTimeEntryRequest>,
) -> Result<(StatusCode, Json<TimeEntryResponse>), ApiError> {
    // Verify project belongs to org
    let project_exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM projects WHERE id = $1 AND organization_id = $2",
    )
    .bind(body.project_id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if project_exists == 0 {
        return Err(ApiError::not_found("Project"));
    }

    let is_billable = body.is_billable.unwrap_or(true);
    let hourly_rate = body.hourly_rate.unwrap_or(rust_decimal::Decimal::ZERO);

    let duration_seconds = body.ended_at.map(|end| {
        (end - body.started_at).num_seconds() as i32
    });

    let entry = sqlx::query_as::<_, TimeEntryResponse>(
        "INSERT INTO time_entries (organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at"
    )
    .bind(auth_user.org_id)
    .bind(body.project_id)
    .bind(body.task_id)
    .bind(auth_user.user_id)
    .bind(&body.description)
    .bind(body.started_at)
    .bind(body.ended_at)
    .bind(duration_seconds)
    .bind(is_billable)
    .bind(hourly_rate)
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(entry)))
}

pub async fn start_timer(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<StartTimerRequest>,
) -> Result<(StatusCode, Json<TimeEntryResponse>), ApiError> {
    // Check no running timer exists
    let running: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM time_entries WHERE user_id = $1 AND organization_id = $2 AND ended_at IS NULL",
    )
    .bind(auth_user.user_id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if running > 0 {
        return Err(ApiError::conflict(
            "TIMER_ALREADY_RUNNING",
            "You already have a running timer. Stop it first.",
        ));
    }

    // Verify project belongs to org
    let project_exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM projects WHERE id = $1 AND organization_id = $2",
    )
    .bind(body.project_id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if project_exists == 0 {
        return Err(ApiError::not_found("Project"));
    }

    let entry = sqlx::query_as::<_, TimeEntryResponse>(
        "INSERT INTO time_entries (organization_id, project_id, task_id, user_id, description, started_at, is_billable, hourly_rate) VALUES ($1, $2, $3, $4, $5, NOW(), true, 0) RETURNING id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at"
    )
    .bind(auth_user.org_id)
    .bind(body.project_id)
    .bind(body.task_id)
    .bind(auth_user.user_id)
    .bind(&body.description)
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(entry)))
}

pub async fn stop_timer(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<TimeEntryResponse>, ApiError> {
    let entry = sqlx::query_as::<_, TimeEntryResponse>(
        "UPDATE time_entries SET ended_at = NOW(), duration_seconds = EXTRACT(EPOCH FROM (NOW() - started_at))::int WHERE id = $1 AND user_id = $2 AND organization_id = $3 AND ended_at IS NULL RETURNING id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at"
    )
    .bind(id)
    .bind(auth_user.user_id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Running timer"))?;

    Ok(Json(entry))
}

pub async fn get_running_timer(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> Result<Json<Option<TimeEntryResponse>>, ApiError> {
    let entry = sqlx::query_as::<_, TimeEntryResponse>(
        "SELECT id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at FROM time_entries WHERE user_id = $1 AND organization_id = $2 AND ended_at IS NULL LIMIT 1"
    )
    .bind(auth_user.user_id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?;

    Ok(Json(entry))
}

pub async fn update_time_entry(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateTimeEntryRequest>,
) -> Result<Json<TimeEntryResponse>, ApiError> {
    // Recompute duration if both started_at and ended_at are available
    let entry = sqlx::query_as::<_, TimeEntryResponse>(
        "UPDATE time_entries SET description = COALESCE($3, description), started_at = COALESCE($4, started_at), ended_at = COALESCE($5, ended_at), is_billable = COALESCE($6, is_billable), hourly_rate = COALESCE($7, hourly_rate), duration_seconds = CASE WHEN COALESCE($5, ended_at) IS NOT NULL THEN EXTRACT(EPOCH FROM (COALESCE($5, ended_at) - COALESCE($4, started_at)))::int ELSE duration_seconds END WHERE id = $1 AND organization_id = $2 RETURNING id, organization_id, project_id, task_id, user_id, description, started_at, ended_at, duration_seconds, is_billable, hourly_rate, created_at"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .bind(&body.description)
    .bind(body.started_at)
    .bind(body.ended_at)
    .bind(body.is_billable)
    .bind(body.hourly_rate)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Time entry"))?;

    Ok(Json(entry))
}

pub async fn delete_time_entry(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    let result = sqlx::query(
        "DELETE FROM time_entries WHERE id = $1 AND organization_id = $2",
    )
    .bind(id)
    .bind(auth_user.org_id)
    .execute(&state.db)
    .await?;

    if result.rows_affected() == 0 {
        return Err(ApiError::not_found("Time entry"));
    }

    Ok(StatusCode::NO_CONTENT)
}
