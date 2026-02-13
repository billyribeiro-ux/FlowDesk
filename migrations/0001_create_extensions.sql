-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- Fuzzy text search

-- Create custom types
CREATE TYPE plan_tier AS ENUM ('free', 'solo', 'team', 'agency');
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'member', 'contractor');
CREATE TYPE auth_provider AS ENUM ('email', 'google', 'apple');
CREATE TYPE project_status AS ENUM ('draft', 'active', 'review', 'complete', 'archived', 'paused');
CREATE TYPE project_type AS ENUM ('fixed', 'hourly', 'retainer');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'review', 'done');
CREATE TYPE task_priority AS ENUM ('none', 'low', 'medium', 'high', 'urgent');
CREATE TYPE proposal_status AS ENUM ('draft', 'sent', 'viewed', 'accepted', 'declined', 'expired');
CREATE TYPE contract_status AS ENUM ('draft', 'sent', 'signed', 'expired', 'cancelled');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded');
CREATE TYPE payment_method AS ENUM ('card', 'ach', 'paypal', 'manual');
CREATE TYPE payment_status AS ENUM ('pending', 'succeeded', 'failed', 'refunded');
CREATE TYPE message_content_type AS ENUM ('text', 'voice', 'system');
CREATE TYPE signature_type AS ENUM ('drawn', 'typed', 'uploaded');
CREATE TYPE signer_role AS ENUM ('freelancer', 'client', 'witness');
CREATE TYPE booking_status AS ENUM ('confirmed', 'cancelled', 'completed', 'no_show');
CREATE TYPE booking_payment_status AS ENUM ('free', 'paid', 'pending');
