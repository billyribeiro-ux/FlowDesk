use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};

/// Middleware that sets PostgreSQL session variables for RLS.
/// Must run AFTER require_auth middleware.
pub async fn set_org_context(
    State(state): State<AppState>,
    req: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let auth_user = req
        .extensions()
        .get::<AuthUser>()
        .cloned()
        .ok_or_else(|| ApiError::unauthorized("Missing auth context"))?;

    sqlx::query("SELECT set_config('app.current_org_id', $1, true), set_config('app.current_user_id', $2, true)")
        .bind(auth_user.org_id.to_string())
        .bind(auth_user.user_id.to_string())
        .execute(&state.db)
        .await
        .map_err(|e| {
            tracing::error!("Failed to set RLS context: {:?}", e);
            ApiError::internal("Failed to set organization context")
        })?;

    Ok(next.run(req).await)
}
