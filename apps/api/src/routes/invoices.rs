use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use chrono::{DateTime, NaiveDate, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};
use crate::routes::clients::{PaginatedResponse, PaginationMeta};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct ListInvoicesQuery {
    pub page: Option<i64>,
    pub page_size: Option<i64>,
    pub status: Option<String>,
    pub client_id: Option<Uuid>,
}

#[derive(Deserialize)]
pub struct LineItemRequest {
    pub description: String,
    pub quantity: Decimal,
    pub unit_price: Decimal,
    pub tax_rate: Option<Decimal>,
    pub discount_percent: Option<Decimal>,
    pub time_entry_ids: Option<Vec<Uuid>>,
}

#[derive(Deserialize)]
pub struct CreateInvoiceRequest {
    pub client_id: Uuid,
    pub project_id: Option<Uuid>,
    pub issue_date: NaiveDate,
    pub due_date: NaiveDate,
    pub currency: Option<String>,
    pub notes: Option<String>,
    pub terms: Option<String>,
    pub line_items: Vec<LineItemRequest>,
    pub is_recurring: Option<bool>,
}

#[derive(Deserialize)]
pub struct UpdateInvoiceRequest {
    pub issue_date: Option<NaiveDate>,
    pub due_date: Option<NaiveDate>,
    pub notes: Option<String>,
    pub terms: Option<String>,
    pub currency: Option<String>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct InvoiceResponse {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub client_id: Uuid,
    pub project_id: Option<Uuid>,
    pub invoice_number: String,
    pub status: String,
    pub issue_date: NaiveDate,
    pub due_date: NaiveDate,
    pub currency: String,
    pub subtotal: Decimal,
    pub tax_amount: Decimal,
    pub discount_amount: Decimal,
    pub total: Decimal,
    pub amount_paid: Decimal,
    pub notes: Option<String>,
    pub terms: Option<String>,
    pub is_recurring: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct InvoiceLineItemResponse {
    pub id: Uuid,
    pub invoice_id: Uuid,
    pub description: String,
    pub quantity: Decimal,
    pub unit_price: Decimal,
    pub tax_rate: Decimal,
    pub discount_percent: Decimal,
    pub line_total: Decimal,
    pub position: i32,
}

#[derive(Serialize)]
pub struct InvoiceWithItems {
    #[serde(flatten)]
    pub invoice: InvoiceResponse,
    pub line_items: Vec<InvoiceLineItemResponse>,
}

#[derive(Serialize)]
pub struct InvoiceSendResponse {
    pub sent_at: DateTime<Utc>,
    pub payment_url: String,
}

#[derive(Serialize)]
pub struct MessageResponse {
    pub message: String,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn list_invoices(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<ListInvoicesQuery>,
) -> Result<Json<PaginatedResponse<InvoiceResponse>>, ApiError> {
    let page = params.page.unwrap_or(1).max(1);
    let page_size = params.page_size.unwrap_or(25).clamp(1, 100);
    let offset = (page - 1) * page_size;

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM invoices WHERE organization_id = $1 AND ($2::text IS NULL OR status::text = $2) AND ($3::uuid IS NULL OR client_id = $3)"
    )
    .bind(auth_user.org_id)
    .bind(&params.status)
    .bind(params.client_id)
    .fetch_one(&state.db)
    .await?;

    let invoices = sqlx::query_as::<_, InvoiceResponse>(
        "SELECT id, organization_id, client_id, project_id, invoice_number, status::text as status, issue_date, due_date, currency, subtotal, tax_amount, discount_amount, total, amount_paid, notes, terms, is_recurring, created_at, updated_at FROM invoices WHERE organization_id = $1 AND ($2::text IS NULL OR status::text = $2) AND ($3::uuid IS NULL OR client_id = $3) ORDER BY created_at DESC LIMIT $4 OFFSET $5"
    )
    .bind(auth_user.org_id)
    .bind(&params.status)
    .bind(params.client_id)
    .bind(page_size)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(PaginatedResponse {
        data: invoices,
        pagination: PaginationMeta {
            page,
            page_size,
            total,
            total_pages: (total as f64 / page_size as f64).ceil() as i64,
        },
    }))
}

pub async fn create_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(body): Json<CreateInvoiceRequest>,
) -> Result<(StatusCode, Json<InvoiceWithItems>), ApiError> {
    if body.line_items.is_empty() {
        return Err(ApiError::validation("At least one line item is required"));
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

    // Generate invoice number: INV-{year}-{sequence}
    let year = body.issue_date.format("%Y").to_string();
    let seq: i64 = sqlx::query_scalar(
        "SELECT COALESCE(MAX(CAST(SPLIT_PART(invoice_number, '-', 3) AS INTEGER)), 0) + 1 FROM invoices WHERE organization_id = $1 AND invoice_number LIKE $2"
    )
    .bind(auth_user.org_id)
    .bind(format!("INV-{year}-%"))
    .fetch_one(&state.db)
    .await?;

    let invoice_number = format!("INV-{year}-{seq:03}");

    // Calculate totals
    let mut subtotal = Decimal::ZERO;
    let mut total_tax = Decimal::ZERO;
    let mut total_discount = Decimal::ZERO;

    for item in &body.line_items {
        let line_subtotal = item.quantity * item.unit_price;
        let tax_rate = item.tax_rate.unwrap_or(Decimal::ZERO);
        let discount_pct = item.discount_percent.unwrap_or(Decimal::ZERO);

        let discount = line_subtotal * discount_pct / Decimal::from(100);
        let after_discount = line_subtotal - discount;
        let tax = after_discount * tax_rate / Decimal::from(100);

        subtotal += line_subtotal;
        total_discount += discount;
        total_tax += tax;
    }

    let total = subtotal - total_discount + total_tax;
    let currency = body.currency.as_deref().unwrap_or("USD");
    let is_recurring = body.is_recurring.unwrap_or(false);

    // Begin transaction
    let mut tx = state.db.begin().await.map_err(|e| {
        tracing::error!("Failed to begin transaction: {:?}", e);
        ApiError::internal("Database error")
    })?;

    let invoice = sqlx::query_as::<_, InvoiceResponse>(
        "INSERT INTO invoices (organization_id, client_id, project_id, invoice_number, status, issue_date, due_date, currency, subtotal, tax_amount, discount_amount, total, amount_paid, notes, terms, is_recurring) VALUES ($1, $2, $3, $4, 'draft', $5, $6, $7, $8, $9, $10, $11, 0, $12, $13, $14) RETURNING id, organization_id, client_id, project_id, invoice_number, status::text as status, issue_date, due_date, currency, subtotal, tax_amount, discount_amount, total, amount_paid, notes, terms, is_recurring, created_at, updated_at"
    )
    .bind(auth_user.org_id)
    .bind(body.client_id)
    .bind(body.project_id)
    .bind(&invoice_number)
    .bind(body.issue_date)
    .bind(body.due_date)
    .bind(currency)
    .bind(subtotal)
    .bind(total_tax)
    .bind(total_discount)
    .bind(total)
    .bind(&body.notes)
    .bind(&body.terms)
    .bind(is_recurring)
    .fetch_one(&mut *tx)
    .await?;

    // Insert line items
    let mut line_items = Vec::new();
    for (i, item) in body.line_items.iter().enumerate() {
        let line_subtotal = item.quantity * item.unit_price;
        let discount_pct = item.discount_percent.unwrap_or(Decimal::ZERO);
        let tax_rate = item.tax_rate.unwrap_or(Decimal::ZERO);
        let discount = line_subtotal * discount_pct / Decimal::from(100);
        let after_discount = line_subtotal - discount;
        let tax = after_discount * tax_rate / Decimal::from(100);
        let line_total = after_discount + tax;

        let li = sqlx::query_as::<_, InvoiceLineItemResponse>(
            "INSERT INTO invoice_line_items (invoice_id, description, quantity, unit_price, tax_rate, discount_percent, line_total, position) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, invoice_id, description, quantity, unit_price, tax_rate, discount_percent, line_total, position"
        )
        .bind(invoice.id)
        .bind(&item.description)
        .bind(item.quantity)
        .bind(item.unit_price)
        .bind(tax_rate)
        .bind(discount_pct)
        .bind(line_total)
        .bind(i as i32)
        .fetch_one(&mut *tx)
        .await?;

        line_items.push(li);
    }

    tx.commit().await.map_err(|e| {
        tracing::error!("Failed to commit transaction: {:?}", e);
        ApiError::internal("Database error")
    })?;

    Ok((StatusCode::CREATED, Json(InvoiceWithItems { invoice, line_items })))
}

pub async fn get_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<InvoiceWithItems>, ApiError> {
    let invoice = sqlx::query_as::<_, InvoiceResponse>(
        "SELECT id, organization_id, client_id, project_id, invoice_number, status::text as status, issue_date, due_date, currency, subtotal, tax_amount, discount_amount, total, amount_paid, notes, terms, is_recurring, created_at, updated_at FROM invoices WHERE id = $1 AND organization_id = $2"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| ApiError::not_found("Invoice"))?;

    let line_items = sqlx::query_as::<_, InvoiceLineItemResponse>(
        "SELECT id, invoice_id, description, quantity, unit_price, tax_rate, discount_percent, line_total, position FROM invoice_line_items WHERE invoice_id = $1 ORDER BY position"
    )
    .bind(id)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(InvoiceWithItems { invoice, line_items }))
}

pub async fn update_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateInvoiceRequest>,
) -> Result<Json<InvoiceResponse>, ApiError> {
    // Can only update non-paid invoices
    let current_status: Option<String> = sqlx::query_scalar(
        "SELECT status::text FROM invoices WHERE id = $1 AND organization_id = $2",
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?;

    match current_status.as_deref() {
        None => return Err(ApiError::not_found("Invoice")),
        Some("paid") => return Err(ApiError::validation("Cannot update a paid invoice")),
        _ => {}
    }

    let invoice = sqlx::query_as::<_, InvoiceResponse>(
        "UPDATE invoices SET issue_date = COALESCE($3, issue_date), due_date = COALESCE($4, due_date), notes = COALESCE($5, notes), terms = COALESCE($6, terms), currency = COALESCE($7, currency) WHERE id = $1 AND organization_id = $2 RETURNING id, organization_id, client_id, project_id, invoice_number, status::text as status, issue_date, due_date, currency, subtotal, tax_amount, discount_amount, total, amount_paid, notes, terms, is_recurring, created_at, updated_at"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .bind(body.issue_date)
    .bind(body.due_date)
    .bind(&body.notes)
    .bind(&body.terms)
    .bind(&body.currency)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(invoice))
}

pub async fn delete_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    // Can only delete draft invoices
    let current_status: Option<String> = sqlx::query_scalar(
        "SELECT status::text FROM invoices WHERE id = $1 AND organization_id = $2",
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_optional(&state.db)
    .await?;

    match current_status.as_deref() {
        None => return Err(ApiError::not_found("Invoice")),
        Some("draft") => {}
        _ => return Err(ApiError::validation("Only draft invoices can be deleted")),
    }

    sqlx::query("DELETE FROM invoices WHERE id = $1 AND organization_id = $2")
        .bind(id)
        .bind(auth_user.org_id)
        .execute(&state.db)
        .await?;

    Ok(StatusCode::NO_CONTENT)
}

pub async fn send_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<InvoiceSendResponse>, ApiError> {
    // Update status to sent
    let result = sqlx::query(
        "UPDATE invoices SET status = 'sent', sent_at = NOW() WHERE id = $1 AND organization_id = $2 AND status IN ('draft', 'sent')"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .execute(&state.db)
    .await?;

    if result.rows_affected() == 0 {
        return Err(ApiError::not_found("Invoice"));
    }

    // TODO: Send email via Resend, generate payment link
    let payment_url = format!(
        "{}/pay/{}",
        state.config.app_url, id
    );

    Ok(Json(InvoiceSendResponse {
        sent_at: Utc::now(),
        payment_url,
    }))
}

pub async fn remind_invoice(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> Result<Json<MessageResponse>, ApiError> {
    // Verify invoice exists and is in a sendable state
    let exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM invoices WHERE id = $1 AND organization_id = $2 AND status IN ('sent', 'viewed', 'partial', 'overdue')"
    )
    .bind(id)
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    if exists == 0 {
        return Err(ApiError::not_found("Invoice"));
    }

    // TODO: Send reminder email via Resend

    Ok(Json(MessageResponse {
        message: "Reminder sent".to_string(),
    }))
}

pub async fn get_payment_link(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<serde_json::Value>, ApiError> {
    // Public endpoint — verify invoice exists
    let exists: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM invoices WHERE id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue')"
    )
    .bind(id)
    .fetch_one(&state.db)
    .await?;

    if exists == 0 {
        return Err(ApiError::not_found("Invoice"));
    }

    let url = format!("{}/pay/{}", state.config.app_url, id);
    let expires_at = Utc::now() + chrono::Duration::days(30);

    Ok(Json(serde_json::json!({
        "url": url,
        "expires_at": expires_at.to_rfc3339()
    })))
}
