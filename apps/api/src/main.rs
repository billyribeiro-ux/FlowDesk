mod config;
mod error;
mod middleware;
mod routes;
mod state;

use axum::{
    middleware as axum_mw,
    routing::{get, patch, post},
    Router,
};
use sqlx::postgres::PgPoolOptions;
use tower_http::cors::{AllowHeaders, AllowMethods, CorsLayer};
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::config::Config;
use crate::state::AppState;

#[tokio::main]
async fn main() {
    // Initialize tracing
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| {
            "flowdesk_api=debug,tower_http=debug,axum=trace".into()
        }))
        .with(tracing_subscriber::fmt::layer())
        .init();

    // Load config
    let config = Config::from_env().expect("Failed to load configuration");
    tracing::info!("Starting {} on port {}", config.app_name, config.api_port);

    // Connect to PostgreSQL
    let db = PgPoolOptions::new()
        .max_connections(config.database_max_connections)
        .connect(&config.database_url)
        .await
        .expect("Failed to connect to PostgreSQL");

    tracing::info!("Connected to PostgreSQL");

    // Connect to Redis
    let redis_client =
        redis::Client::open(config.redis_url.as_str()).expect("Invalid Redis URL");
    let redis_conn = redis::aio::ConnectionManager::new(redis_client)
        .await
        .expect("Failed to connect to Redis");

    tracing::info!("Connected to Redis");

    let state = AppState {
        db,
        redis: redis_conn,
        config: config.clone(),
    };

    // Build router
    let app = build_router(state.clone(), &config);

    let addr = format!("0.0.0.0:{}", config.api_port);
    let listener = tokio::net::TcpListener::bind(&addr)
        .await
        .expect("Failed to bind address");

    tracing::info!("Listening on {addr}");
    axum::serve(listener, app).await.expect("Server error");
}

fn build_router(state: AppState, config: &Config) -> Router {
    // Public routes (no auth required)
    let public_routes = Router::new()
        .route("/health", get(routes::health::health_check))
        .route("/api/v1/auth/register", post(routes::auth::register))
        .route("/api/v1/auth/login", post(routes::auth::login))
        .route(
            "/api/v1/auth/magic-link/request",
            post(routes::auth::request_magic_link),
        )
        .route(
            "/api/v1/auth/magic-link/verify",
            post(routes::auth::verify_magic_link),
        )
        .route("/api/v1/auth/refresh", post(routes::auth::refresh))
        // Stripe webhook (no auth — verified by signature)
        .route(
            "/api/v1/payments/webhook",
            post(routes::payments::webhook),
        )
        // Invoice payment link (public)
        .route(
            "/api/v1/invoices/{id}/payment-link",
            get(routes::invoices::get_payment_link),
        );

    // Protected routes (require auth + org context)
    let protected_routes = Router::new()
        // Auth
        .route("/api/v1/auth/logout", post(routes::auth::logout))
        // Clients
        .route(
            "/api/v1/clients",
            get(routes::clients::list_clients).post(routes::clients::create_client),
        )
        .route(
            "/api/v1/clients/{id}",
            get(routes::clients::get_client)
                .patch(routes::clients::update_client)
                .delete(routes::clients::delete_client),
        )
        // Projects
        .route(
            "/api/v1/projects",
            get(routes::projects::list_projects).post(routes::projects::create_project),
        )
        .route(
            "/api/v1/projects/{id}",
            get(routes::projects::get_project)
                .patch(routes::projects::update_project)
                .delete(routes::projects::delete_project),
        )
        // Time Entries
        .route(
            "/api/v1/time-entries",
            get(routes::time_entries::list_time_entries)
                .post(routes::time_entries::create_time_entry),
        )
        .route(
            "/api/v1/time-entries/start",
            post(routes::time_entries::start_timer),
        )
        .route(
            "/api/v1/time-entries/running",
            get(routes::time_entries::get_running_timer),
        )
        .route(
            "/api/v1/time-entries/{id}",
            patch(routes::time_entries::update_time_entry)
                .delete(routes::time_entries::delete_time_entry),
        )
        .route(
            "/api/v1/time-entries/{id}/stop",
            post(routes::time_entries::stop_timer),
        )
        // Invoices
        .route(
            "/api/v1/invoices",
            get(routes::invoices::list_invoices).post(routes::invoices::create_invoice),
        )
        .route(
            "/api/v1/invoices/{id}",
            get(routes::invoices::get_invoice)
                .patch(routes::invoices::update_invoice)
                .delete(routes::invoices::delete_invoice),
        )
        .route(
            "/api/v1/invoices/{id}/send",
            post(routes::invoices::send_invoice),
        )
        .route(
            "/api/v1/invoices/{id}/remind",
            post(routes::invoices::remind_invoice),
        )
        // Payments
        .route(
            "/api/v1/payments/create-intent",
            post(routes::payments::create_payment_intent),
        )
        .route(
            "/api/v1/payments",
            get(routes::payments::list_payments),
        )
        // Analytics
        .route(
            "/api/v1/analytics/revenue",
            get(routes::analytics::revenue),
        )
        .route(
            "/api/v1/analytics/outstanding",
            get(routes::analytics::outstanding),
        )
        .route(
            "/api/v1/analytics/utilization",
            get(routes::analytics::utilization),
        )
        .route(
            "/api/v1/analytics/forecast",
            get(routes::analytics::forecast),
        )
        .layer(axum_mw::from_fn_with_state(
            state.clone(),
            middleware::org_context::set_org_context,
        ))
        .layer(axum_mw::from_fn_with_state(
            state.clone(),
            middleware::auth::require_auth,
        ));

    // CORS
    let cors = CorsLayer::new()
        .allow_origin(
            config
                .cors_origin
                .parse::<http::HeaderValue>()
                .unwrap_or_else(|_| "http://localhost:5173".parse().unwrap()),
        )
        .allow_methods(AllowMethods::any())
        .allow_headers(AllowHeaders::any())
        .allow_credentials(true);

    Router::new()
        .merge(public_routes)
        .merge(protected_routes)
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(state)
}
