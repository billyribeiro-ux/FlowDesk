use axum::{
    extract::{Query, State},
    Extension, Json,
};
use chrono::Utc;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, middleware::auth::AuthUser, state::AppState};

// ── Request / Response types ────────────────────────────────────

#[derive(Deserialize)]
pub struct RevenueQuery {
    pub period: Option<String>,
    pub start_date: Option<String>,
}

#[derive(Serialize)]
pub struct RevenueResponse {
    pub total: Decimal,
    pub by_period: Vec<PeriodAmount>,
    pub by_client: Vec<ClientAmount>,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct PeriodAmount {
    pub date: String,
    pub amount: Decimal,
}

#[derive(Serialize, sqlx::FromRow)]
pub struct ClientAmount {
    pub client_id: Uuid,
    pub name: String,
    pub amount: Decimal,
}

#[derive(Serialize)]
pub struct OutstandingResponse {
    pub total: Decimal,
    pub aging: AgingBuckets,
}

#[derive(Serialize)]
pub struct AgingBuckets {
    pub current: Decimal,
    #[serde(rename = "1_30")]
    pub days_1_30: Decimal,
    #[serde(rename = "31_60")]
    pub days_31_60: Decimal,
    #[serde(rename = "61_90")]
    pub days_61_90: Decimal,
    #[serde(rename = "90_plus")]
    pub days_90_plus: Decimal,
}

#[derive(Deserialize)]
pub struct UtilizationQuery {
    pub period: Option<String>,
}

#[derive(Serialize)]
pub struct UtilizationResponse {
    pub billable_hours: Decimal,
    pub total_hours: Decimal,
    pub rate: Decimal,
    pub effective_hourly_rate: Decimal,
}

#[derive(Serialize)]
pub struct ForecastResponse {
    pub next_30_days: Decimal,
    pub next_60_days: Decimal,
    pub next_90_days: Decimal,
    pub recurring_monthly: Decimal,
}

// ── Handlers ────────────────────────────────────────────────────

pub async fn revenue(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<RevenueQuery>,
) -> Result<Json<RevenueResponse>, ApiError> {
    let period = params.period.as_deref().unwrap_or("month");

    let trunc = match period {
        "week" => "week",
        "quarter" => "quarter",
        "year" => "year",
        _ => "month",
    };

    // Total revenue from paid invoices
    let total: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('paid', 'partial')"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    // Revenue by period
    let by_period = sqlx::query_as::<_, PeriodAmount>(
        &format!(
            "SELECT DATE_TRUNC('{}', paid_at)::text as date, SUM(amount_paid) as amount FROM invoices WHERE organization_id = $1 AND paid_at IS NOT NULL GROUP BY DATE_TRUNC('{}', paid_at) ORDER BY date",
            trunc, trunc
        )
    )
    .bind(auth_user.org_id)
    .fetch_all(&state.db)
    .await?;

    // Revenue by client
    let by_client = sqlx::query_as::<_, ClientAmount>(
        "SELECT i.client_id, c.name, SUM(i.amount_paid) as amount FROM invoices i JOIN clients c ON c.id = i.client_id WHERE i.organization_id = $1 AND i.status IN ('paid', 'partial') GROUP BY i.client_id, c.name ORDER BY amount DESC LIMIT 10"
    )
    .bind(auth_user.org_id)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(RevenueResponse { total, by_period, by_client }))
}

pub async fn outstanding(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> Result<Json<OutstandingResponse>, ApiError> {
    let total: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue')"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    // Aging buckets based on due_date
    let current: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date >= CURRENT_DATE"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let days_1_30: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date < CURRENT_DATE AND due_date >= CURRENT_DATE - INTERVAL '30 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let days_31_60: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date < CURRENT_DATE - INTERVAL '30 days' AND due_date >= CURRENT_DATE - INTERVAL '60 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let days_61_90: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date < CURRENT_DATE - INTERVAL '60 days' AND due_date >= CURRENT_DATE - INTERVAL '90 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let days_90_plus: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date < CURRENT_DATE - INTERVAL '90 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(OutstandingResponse {
        total,
        aging: AgingBuckets {
            current,
            days_1_30,
            days_31_60,
            days_61_90,
            days_90_plus,
        },
    }))
}

pub async fn utilization(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<UtilizationQuery>,
) -> Result<Json<UtilizationResponse>, ApiError> {
    let period = params.period.as_deref().unwrap_or("month");

    let interval = match period {
        "week" => "7 days",
        _ => "30 days",
    };

    #[derive(sqlx::FromRow)]
    struct UtilRow {
        billable_seconds: Option<i64>,
        total_seconds: Option<i64>,
        billable_revenue: Option<Decimal>,
    }

    let row = sqlx::query_as::<_, UtilRow>(
        &format!(
            "SELECT COALESCE(SUM(CASE WHEN is_billable THEN duration_seconds ELSE 0 END), 0) as billable_seconds, COALESCE(SUM(duration_seconds), 0) as total_seconds, COALESCE(SUM(CASE WHEN is_billable THEN (duration_seconds::numeric / 3600) * hourly_rate ELSE 0 END), 0) as billable_revenue FROM time_entries WHERE organization_id = $1 AND ended_at IS NOT NULL AND started_at >= NOW() - INTERVAL '{}'",
            interval
        )
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let billable_secs = row.billable_seconds.unwrap_or(0);
    let total_secs = row.total_seconds.unwrap_or(0);
    let billable_rev = row.billable_revenue.unwrap_or(Decimal::ZERO);

    let billable_hours = Decimal::from(billable_secs) / Decimal::from(3600);
    let total_hours = Decimal::from(total_secs) / Decimal::from(3600);

    let rate = if total_hours > Decimal::ZERO {
        (billable_hours / total_hours) * Decimal::from(100)
    } else {
        Decimal::ZERO
    };

    let effective_hourly_rate = if billable_hours > Decimal::ZERO {
        billable_rev / billable_hours
    } else {
        Decimal::ZERO
    };

    Ok(Json(UtilizationResponse {
        billable_hours,
        total_hours,
        rate,
        effective_hourly_rate,
    }))
}

pub async fn forecast(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> Result<Json<ForecastResponse>, ApiError> {
    // Outstanding invoices due within windows
    let next_30: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date <= CURRENT_DATE + INTERVAL '30 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let next_60: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date <= CURRENT_DATE + INTERVAL '60 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    let next_90: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total - amount_paid), 0) FROM invoices WHERE organization_id = $1 AND status IN ('sent', 'viewed', 'partial', 'overdue') AND due_date <= CURRENT_DATE + INTERVAL '90 days'"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    // Recurring monthly from recurring invoices
    let recurring: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(total), 0) FROM invoices WHERE organization_id = $1 AND is_recurring = true AND status NOT IN ('cancelled', 'refunded')"
    )
    .bind(auth_user.org_id)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(ForecastResponse {
        next_30_days: next_30,
        next_60_days: next_60,
        next_90_days: next_90,
        recurring_monthly: recurring,
    }))
}
