use axum::{
    extract::{Query, State},
    Extension, Json,
};
use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};
use crate::routes::clients::{PaginatedResponse, PaginationMeta};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct CreatePaymentIntentRequest {
    pub invoice_id: Uuid,
}

#[derive(Serialize)]
pub struct PaymentIntentResponse {
    pub client_secret: String,
    pub payment_intent_id: String,
}

#[derive(Deserialize)]
pub struct ListPaymentsQuery {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub invoice_id: Option<Uuid>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct PaymentResponse {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub invoice_id: Uuid,
    pub amount: Decimal,
    pub currency: String,
    pub payment_method: String,
    pub status: String,
    pub stripe_payment_intent_id: Option<String>,
    pub paid_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn create_payment_intent(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<CreatePaymentIntentRequest>,
) -> Result<Json<PaymentIntentResponse>, ApiError> {
    // Load invoice
    let invoice = sqlx::query_as::<_, (Uuid, Decimal, String, Uuid)>(
        "SELECT id, total - amount_paid as remaining, currency, client_id FROM invoices WHERE id = $1 AND organization_id = $2 AND status IN ('sent', 'viewed', 'partial', 'overdue')"
    )
    .bind(body.invoice_id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Invoice"))?;

    let (_invoice_id, remaining, currency, _client_id) = invoice;

    if remaining <= Decimal::ZERO {
        return Err(ApiError::validation("Invoice is already fully paid"));
    }

    // TODO: Create actual Stripe PaymentIntent when Stripe is configured
    // For now, create a pending payment record and return a placeholder
    let stripe_secret = state.config.stripe_secret_key.as_deref();

    if stripe_secret.is_none() || stripe_secret == Some("") {
        // Stripe not configured — create manual payment placeholder
        let payment_intent_id = format!("pi_placeholder_{}", Uuid::new_v4());

        sqlx::query(
            "INSERT INTO payments (organization_id, invoice_id, amount, currency, payment_method, status, stripe_payment_intent_id) VALUES ($1, $2, $3, $4, 'card', 'pending', $5)"
        )
        .bind(auth_user.org_id)
        .bind(body.invoice_id)
        .bind(remaining)
        .bind(&currency)
        .bind(&payment_intent_id)
        .execute(&state.db)
        .await?;

        return Ok(Json(PaymentIntentResponse {
            client_secret: format!("{}_secret_placeholder", payment_intent_id),
            payment_intent_id,
        }));
    }

    // With Stripe configured, would do:
    // stripe::PaymentIntent::create(...)
    // For now return placeholder
    let payment_intent_id = format!("pi_{}", Uuid::new_v4());

    sqlx::query(
        "INSERT INTO payments (organization_id, invoice_id, amount, currency, payment_method, status, stripe_payment_intent_id) VALUES ($1, $2, $3, $4, 'card', 'pending', $5)"
    )
    .bind(auth_user.org_id)
    .bind(body.invoice_id)
    .bind(remaining)
    .bind(&currency)
    .bind(&payment_intent_id)
    .execute(&state.db)
    .await?;

    Ok(Json(PaymentIntentResponse {
        client_secret: format!("{}_secret", payment_intent_id),
        payment_intent_id,
    }))
}

pub async fn webhook(
    State(_state): State<AppState>,
    body: String,
) -> Result<Json<serde_json::Value>, ApiError> {
    // TODO: Verify Stripe webhook signature
    // let sig = headers.get("stripe-signature");
    // stripe::Webhook::construct_event(&body, sig, webhook_secret)?;

    // For now, acknowledge receipt
    tracing::info!("Received webhook payload ({} bytes)", body.len());

    // TODO: Parse event type and handle:
    // - payment_intent.succeeded → update payment + invoice status
    // - payment_intent.payment_failed → update payment status
    // - charge.refunded → update payment status
    // - account.updated → check Connect charges_enabled

    Ok(Json(serde_json::json!({ "received": true })))
}

pub async fn list_payments(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<ListPaymentsQuery>,
) -> Result<Json<PaginatedResponse<PaymentResponse>>, ApiError> {
    let page = params.page.unwrap_or(1).max(1);
    let page_size = params.page_size.unwrap_or(25).clamp(1, 100);
    let offset = (page - 1) * page_size;

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM payments WHERE organization_id = $1 AND ($2::uuid IS NULL OR invoice_id = $2)"
    )
    .bind(auth_user.org_id)
    .bind(params.invoice_id)
    .fetch_one(&state.db)
    .await?;

    let payments = sqlx::query_as::<_, PaymentResponse>(
        "SELECT id, organization_id, invoice_id, amount, currency, payment_method::text as payment_method, status::text as status, stripe_payment_intent_id, paid_at, created_at FROM payments WHERE organization_id = $1 AND ($2::uuid IS NULL OR invoice_id = $2) ORDER BY created_at DESC LIMIT $3 OFFSET $4"
    )
    .bind(auth_user.org_id)
    .bind(params.invoice_id)
    .bind(page_size)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(PaginatedResponse {
        data: payments,
        pagination: PaginationMeta {
            page,
            page_size,
            total,
            total_pages: (total as f64 / page_size as f64).ceil() as i64,
        },
    }))
}
