use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    // App
    pub app_name: String,
    pub app_url: String,
    pub api_url: String,
    pub api_port: u16,
    pub environment: String,

    // Database
    pub database_url: String,
    pub database_max_connections: u32,

    // Redis
    pub redis_url: String,

    // Auth
    pub jwt_secret: String,
    pub jwt_access_expiry_seconds: i64,
    pub jwt_refresh_expiry_seconds: i64,

    // CORS
    pub cors_origin: String,

    // Stripe
    pub stripe_secret_key: Option<String>,
    pub stripe_webhook_secret: Option<String>,

    // Email (Resend)
    pub resend_api_key: Option<String>,
    pub email_from: String,

    // S3/R2
    pub s3_bucket: Option<String>,
    pub s3_region: Option<String>,
    pub s3_endpoint: Option<String>,
    pub s3_access_key_id: Option<String>,
    pub s3_secret_access_key: Option<String>,
    pub cdn_url: Option<String>,

    // AI
    pub openai_api_key: Option<String>,

    // Rate limiting
    pub rate_limit_requests_per_minute: u32,
    pub rate_limit_auth_per_minute: u32,
}

impl Config {
    pub fn from_env() -> Result<Self, String> {
        dotenvy::dotenv().ok();

        Ok(Config {
            app_name: env_or("APP_NAME", "FlowDesk"),
            app_url: env_or("APP_URL", "http://localhost:5173"),
            api_url: env_or("API_URL", "http://localhost:8080"),
            api_port: env_or("PORT", "8080")
                .parse()
                .map_err(|_| "Invalid PORT")?,
            environment: env_or("ENVIRONMENT", "development"),

            database_url: env_required("DATABASE_URL")?,
            database_max_connections: env_or("DATABASE_MAX_CONNECTIONS", "10")
                .parse()
                .map_err(|_| "Invalid DATABASE_MAX_CONNECTIONS")?,

            redis_url: env_required("REDIS_URL")?,

            jwt_secret: env_required("JWT_SECRET")?,
            jwt_access_expiry_seconds: env_or("JWT_ACCESS_EXPIRY_SECONDS", "900")
                .parse()
                .map_err(|_| "Invalid JWT_ACCESS_EXPIRY_SECONDS")?,
            jwt_refresh_expiry_seconds: env_or("JWT_REFRESH_EXPIRY_SECONDS", "604800")
                .parse()
                .map_err(|_| "Invalid JWT_REFRESH_EXPIRY_SECONDS")?,

            cors_origin: env_or("CORS_ORIGIN", "http://localhost:5173"),

            stripe_secret_key: env::var("STRIPE_SECRET_KEY").ok(),
            stripe_webhook_secret: env::var("STRIPE_WEBHOOK_SECRET").ok(),

            resend_api_key: env::var("RESEND_API_KEY").ok(),
            email_from: env_or("EMAIL_FROM", "FlowDesk <noreply@flowdesk.app>"),

            s3_bucket: env::var("S3_BUCKET").ok(),
            s3_region: env::var("S3_REGION").ok(),
            s3_endpoint: env::var("S3_ENDPOINT").ok(),
            s3_access_key_id: env::var("S3_ACCESS_KEY_ID").ok(),
            s3_secret_access_key: env::var("S3_SECRET_ACCESS_KEY").ok(),
            cdn_url: env::var("CDN_URL").ok(),

            openai_api_key: env::var("OPENAI_API_KEY").ok(),

            rate_limit_requests_per_minute: env_or("RATE_LIMIT_REQUESTS_PER_MINUTE", "60")
                .parse()
                .map_err(|_| "Invalid RATE_LIMIT_REQUESTS_PER_MINUTE")?,
            rate_limit_auth_per_minute: env_or("RATE_LIMIT_AUTH_PER_MINUTE", "10")
                .parse()
                .map_err(|_| "Invalid RATE_LIMIT_AUTH_PER_MINUTE")?,
        })
    }

    pub fn is_production(&self) -> bool {
        self.environment == "production"
    }
}

fn env_required(key: &str) -> Result<String, String> {
    env::var(key).map_err(|_| format!("Missing required environment variable: {key}"))
}

fn env_or(key: &str, default: &str) -> String {
    env::var(key).unwrap_or_else(|_| default.to_string())
}
