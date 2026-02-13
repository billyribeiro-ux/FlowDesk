CREATE TABLE organizations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(63) NOT NULL UNIQUE,
  custom_domain VARCHAR(255),
  brand_settings JSONB NOT NULL DEFAULT '{
    "primary_color": "#6366f1",
    "secondary_color": "#818cf8",
    "accent_color": "#4f46e5",
    "font_heading": "Plus Jakarta Sans",
    "font_body": "Inter",
    "logo_url": null,
    "logo_dark_url": null,
    "favicon_url": null,
    "og_image_url": null,
    "welcome_message": null
  }'::jsonb,
  plan_tier              plan_tier NOT NULL DEFAULT 'free',
  stripe_customer_id     VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  stripe_connect_account_id VARCHAR(255),
  payment_setup_complete BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_custom_domain ON organizations(custom_domain) WHERE custom_domain IS NOT NULL;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
