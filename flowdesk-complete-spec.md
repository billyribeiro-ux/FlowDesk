# FlowDesk — Complete Product Specification & Architecture

## Senior Product Developer: Full Feature Brainstorm

---

## Vision Statement

FlowDesk is the operating system for independent professionals. One branded portal replaces the 7+ disconnected tools freelancers and agencies currently juggle. Every client interaction — from first proposal to final payment — happens in one place, under the freelancer's brand, with AI automating the administrative work that steals 30% of a freelancer's productive hours.

---

## Target Users

### Primary Personas

**Solo Freelancer (Sarah)** — Graphic designer, 5-10 active clients. Currently uses Google Drive + PayPal + Notion + email. Looks unprofessional when sending clients to 4 different platforms. Loses ~8 hours/week on admin.

**Small Agency Owner (Marcus)** — Web dev shop, 3 team members, 15-20 active projects. Uses Slack + Trello + FreshBooks + Dropbox + DocuSign. Needs client-facing professionalism + internal project tracking. Losing deals because onboarding feels chaotic.

**Creative Consultant (Priya)** — Brand strategist, high-ticket clients ($5K-$50K projects). Needs polished client experience that matches her premium positioning. Current tools feel duct-taped together.

**Trading Educator / Digital Creator (You)** — Sells courses, memberships, 1-on-1 coaching. Manages content delivery, payments, scheduling, and community. This persona opens the TAM significantly.

### Secondary Personas
- Coaches and consultants (life, business, fitness)
- Accountants and bookkeepers with client practices
- Photographers and videographers
- Virtual assistants managing multiple clients
- Small law firms and solo attorneys

---

## Complete Feature Map

### Module 1: Client Portal (The Core)

The branded client-facing experience. This is what the client sees.

**1.1 Branded Portal Setup**
- Custom subdomain: `clients.sarahdesigns.com` (CNAME support)
- Custom domain support: `portal.sarahdesigns.com`
- Logo upload, brand colors (primary, secondary, accent), custom fonts
- Favicon, meta tags, OG image for social sharing
- Light/dark mode toggle (respects client system preference)
- Custom welcome message per client or global default
- Portal login: magic link (no password), SSO (Google, Apple), or invite-only access

**1.2 Client Dashboard**
- Project overview with status indicators (active, pending review, completed)
- Upcoming milestones with countdown timers
- Recent activity feed (new files, messages, invoices)
- Outstanding invoices with one-click payment
- Quick actions: upload file, send message, approve deliverable
- Notifications center with preferences (email, push, in-app)

**1.3 Client Onboarding Flow**
- Automated welcome sequence triggered on portal invite
- Intake form builder (drag-and-drop fields, conditional logic)
- Contract/SOW presentation with e-signature (built-in, no DocuSign needed)
- Initial payment/deposit collection
- Kick-off questionnaire
- Auto-generated project timeline from SOW milestones
- Welcome video embed (Loom, YouTube, or direct upload)

**1.4 Client Communication**
- Real-time messaging per project (threaded, searchable)
- Rich text editor (markdown, code blocks, embeds)
- File sharing inline with messages (drag-and-drop)
- Voice messages (record and send in-thread)
- @mentions for team members
- Read receipts and typing indicators
- Email fallback: client gets email notification with reply-by-email support
- Message scheduling (draft now, send Monday at 9am)

**1.5 Deliverable Review & Approval**
- Upload deliverables with version history
- Side-by-side version comparison
- Client annotation/markup on images and PDFs
- Approval workflow: Approve / Request Changes / Reject
- Approval creates audit trail (timestamp, IP, client identity)
- Auto-notify freelancer on client action
- Watermarked previews until final payment

---

### Module 2: Project Management (Internal + Client-Facing)

**2.1 Projects**
- Create project from template or scratch
- Link to client, contract, and invoice
- Project status: Draft → Active → Review → Complete → Archived
- Project tags and categories (custom taxonomy)
- Project budget tracking (hours, fixed, retainer)
- Time tracking per task (start/stop timer or manual entry)
- Project health indicator (on track, at risk, behind)

**2.2 Tasks & Milestones**
- Task board (Kanban) with customizable columns
- List view, calendar view, timeline/Gantt view
- Task assignment (self or team members)
- Due dates, priority levels, effort estimates
- Subtasks with checklist format
- Task dependencies (blocked by / blocks)
- Recurring tasks (weekly standup notes, monthly reports)
- Milestones linked to invoices (milestone reached → auto-invoice)

**2.3 Internal Notes & Wiki**
- Project-level internal notes (client never sees)
- Rich text pages with nested structure
- Team-only comments on tasks
- Pin important notes to project dashboard
- Link notes to specific tasks or deliverables

**2.4 Templates**
- Project templates (pre-built task lists, milestones, timelines)
- Industry-specific starters: Web Development, Brand Design, Photography, Consulting, Coaching
- Clone any completed project as template
- Template marketplace (community-contributed, future feature)

---

### Module 3: Proposals, Contracts & E-Signatures

**3.1 Proposal Builder**
- Rich text proposal editor with brand styling
- Drag-and-drop sections: Cover, About, Scope, Timeline, Pricing, Terms
- Interactive pricing tables (client selects options/packages)
- Embedded media (video introductions, portfolio samples)
- Proposal analytics: viewed, time spent per section, downloaded
- Expiration dates with auto-reminder
- Accept/decline with comments

**3.2 Contract Builder**
- Pre-built contract templates (NDA, SOW, MSA, Freelance Agreement)
- Variable insertion: {{client_name}}, {{project_scope}}, {{payment_terms}}
- Clause library (reusable legal blocks)
- Version tracking with diff view
- AI-generated contract drafts from proposal data

**3.3 E-Signatures**
- Legally binding e-signatures (ESIGN Act & eIDAS compliant)
- Draw, type, or upload signature
- Multi-party signing (freelancer + client + additional parties)
- Signing order enforcement
- Certificate of completion (PDF with audit trail)
- Auto-trigger next step on signature (send invoice, create project, start onboarding)

---

### Module 4: Invoicing & Payments

**4.1 Invoice Builder**
- Professional invoice templates (multiple designs)
- Brand-matched styling (colors, logo, fonts)
- Line items: description, quantity, rate, tax, discount
- Auto-calculate from time entries or milestones
- Recurring invoices (weekly, monthly, custom schedule)
- Invoice numbering system (customizable prefix: INV-2026-001)
- Multi-currency support (auto-convert at send time)
- Tax configuration (per line item or global, multiple tax rates)
- Late fee configuration (percentage or flat, grace period)
- Credit notes and refunds

**4.2 Payment Processing**
- Stripe Connect integration (cards, ACH, Apple Pay, Google Pay)
- PayPal integration (optional)
- Instant payment links (shareable URL, QR code)
- Partial payments and deposits
- Payment plans/installments (split into N payments)
- Auto-charge saved payment methods (with client consent)
- Payment reminders: automated escalation (friendly → firm → final notice)
- Stripe fees passed to client option (transparent pricing)

**4.3 Financial Dashboard**
- Revenue overview (MRR, total, by client, by project)
- Outstanding receivables aging report
- Cash flow forecast (based on upcoming invoices and payment patterns)
- Expense tracking (log business expenses, attach receipts)
- Profit per project (revenue - time cost - expenses)
- Tax estimate (quarterly, configurable tax rate)
- Export to QuickBooks, Xero, or CSV
- Year-end summary for tax filing

**4.4 Subscription & Retainer Billing**
- Recurring subscription plans for ongoing clients
- Retainer hours tracking (bucket of hours, usage meter)
- Overage billing (auto-invoice when retainer hours exceeded)
- Client self-service plan management (upgrade, downgrade, cancel)
- Dunning management (failed payment retries, card update requests)

---

### Module 5: File Management & Asset Delivery

**5.1 File Storage**
- Organized file tree per project
- Drag-and-drop upload (multi-file, folder upload)
- File preview (images, PDFs, videos, audio, Office docs)
- Version history per file
- File comments and annotations
- Storage quota per plan tier
- S3-compatible storage backend (scalable)

**5.2 Asset Delivery**
- Delivery packages (group files for handoff)
- Watermarked previews (images, PDFs)
- Download gating: payment required before final files
- Download tracking (who downloaded, when, how many times)
- Expiring download links (time-limited access)
- Zip packaging for bulk downloads
- Brand asset library (logos, guidelines, fonts — persistent per client)

**5.3 Integrations**
- Google Drive sync (two-way)
- Dropbox sync
- Figma embed (live preview of designs)
- GitHub/GitLab link (for dev projects)

---

### Module 6: Scheduling & Meetings

**6.1 Booking System**
- Calendly-style booking pages (branded)
- Multiple meeting types (discovery call, check-in, review, custom)
- Duration options (15, 30, 45, 60 min)
- Buffer time between meetings
- Availability rules (business hours, blocked days, timezone auto-detect)
- Round-robin assignment (for teams)
- Intake questions per meeting type
- Payment required to book (consultation fees)

**6.2 Calendar Integration**
- Google Calendar two-way sync
- Apple Calendar (CalDAV)
- Outlook/Microsoft 365
- iCal feed (universal)
- Conflict detection across all connected calendars

**6.3 Meeting Management**
- Auto-generate video meeting link (Zoom, Google Meet, or built-in)
- Pre-meeting reminders (email + push)
- Meeting notes template (auto-populated with client/project context)
- Post-meeting AI summary (from notes or transcript)
- Follow-up action items auto-created as tasks

---

### Module 7: AI Engine

**7.1 AI Document Generation**
- Generate SOW from chat conversation or intake form
- Generate proposals from project brief
- Generate contracts from proposal terms
- Generate invoice descriptions from time entries
- Summarize long email threads into action items
- Draft client updates from project progress data

**7.2 AI Communication Assistant**
- Smart reply suggestions in client messages
- Tone adjustment (professional, friendly, firm — for payment reminders)
- Late payment follow-up drafts (escalating urgency)
- Client onboarding welcome messages
- Project completion thank-you + review request

**7.3 AI Business Intelligence**
- Revenue forecasting based on pipeline and historical patterns
- Client health scoring (engagement, payment timeliness, communication frequency)
- Pricing recommendations based on project type and market rates
- Time estimation for new projects (based on historical similar projects)
- Churn risk alerts (client going silent, payment delays)

**7.4 AI Intake Processing**
- OCR receipt scanning for expense tracking
- Auto-categorize uploaded files
- Extract key terms from contracts for summary view
- Parse client emails into structured project briefs

---

### Module 8: Team Collaboration (Agency Tier)

**8.1 Team Management**
- Invite team members with role-based access (Owner, Admin, Member, Contractor)
- Per-project access control (who sees what)
- Team member profiles (skills, rates, availability)
- Capacity planning view (who's overloaded, who's available)

**8.2 Internal Communication**
- Team chat (separate from client-facing messages)
- Internal comments on tasks (hidden from client)
- @mention notifications
- Daily standup bot (optional automated check-in)

**8.3 Contractor Management**
- Invite external contractors to specific projects
- Contractor portal (limited view — their tasks, time tracking, files)
- Contractor payment tracking (log payouts, calculate profit margins)
- 1099 generation at year-end (US)

---

### Module 9: Analytics & Reporting

**9.1 Business Dashboard**
- Total revenue (current month, quarter, year, all-time)
- Revenue by client (Pareto analysis — which 20% of clients = 80% of revenue)
- Revenue by service type
- Average project value and duration
- Client acquisition timeline (pipeline velocity)
- Utilization rate (billable vs total hours)
- Effective hourly rate (total revenue / total hours worked)

**9.2 Client Reports**
- Auto-generated project status reports (weekly/monthly)
- Time & budget burn reports
- Deliverable tracking report
- Payment history report
- Export as branded PDF

**9.3 Team Reports (Agency)**
- Team utilization rates
- Revenue per team member
- Project profitability by team member
- Time tracking accuracy (logged vs estimated)

---

### Module 10: Integrations & API

**10.1 Native Integrations**
- Stripe (payments)
- QuickBooks / Xero (accounting)
- Google Workspace (Calendar, Drive, Gmail)
- Microsoft 365 (Calendar, OneDrive, Outlook)
- Zoom / Google Meet (video)
- Slack (notifications)
- Zapier / Make (automation)
- Notion (two-way sync, future)

**10.2 Public API**
- RESTful API with OpenAPI 3.1 spec
- Webhook system (events: invoice.paid, project.created, message.sent, etc.)
- OAuth 2.0 for third-party apps
- Rate limiting, API key management
- SDK (TypeScript, Python)

**10.3 Embeddable Widgets**
- Embed booking widget on external website
- Embed payment form
- Embed client login portal
- White-label embed options (no FlowDesk branding)

---

### Module 11: Notifications & Automation

**11.1 Notification System**
- In-app notification center
- Email notifications (customizable templates, branded)
- Push notifications (mobile + desktop)
- SMS notifications (critical: payment received, contract signed)
- Notification preferences per user (granular control)

**11.2 Automation Engine**
- Trigger → Condition → Action workflow builder
- Pre-built automations:
  - Contract signed → Create project → Send welcome → Generate first invoice
  - Invoice overdue 7 days → Send reminder
  - Invoice overdue 30 days → Send firm notice + pause project
  - Milestone completed → Send invoice → Notify client
  - Client inactive 14 days → Send check-in message
  - Project completed → Send thank-you + request testimonial
  - Payment received → Send receipt → Unlock deliverable files
- Custom automations (visual workflow builder, future phase)

---

### Module 12: Mobile Experience

**12.1 Progressive Web App**
- Full PWA with offline support
- Install to home screen (iOS + Android)
- Push notifications
- Camera access for receipt scanning and photo uploads
- Responsive design — every feature works on mobile

**12.2 Mobile-Optimized Features**
- Quick invoice creation (3 taps)
- Time tracking widget
- Message reply from notification
- File upload from camera roll
- Approve/reject deliverables on-the-go
- Payment link sharing via native share sheet

---

### Module 13: Security & Compliance

**13.1 Authentication**
- Email + password with argon2 hashing
- Magic link login (passwordless)
- OAuth (Google, Apple, Microsoft)
- Two-factor authentication (TOTP, SMS)
- Session management (view active sessions, revoke remotely)
- IP allowlisting (agency/enterprise tier)

**13.2 Data Security**
- AES-256 encryption at rest
- TLS 1.3 in transit
- SOC 2 Type II compliance roadmap
- GDPR compliant (data export, right to deletion)
- CCPA compliant
- Audit log (every action timestamped, user, IP)
- Data residency options (US, EU)

**13.3 E-Signature Compliance**
- ESIGN Act (US)
- eIDAS (EU)
- UETA compliance
- Tamper-evident seal on signed documents
- Certificate of completion with full audit trail

---

## Technical Architecture — Apple Principal Engineer ICT Level 7

---

### Stack Selection: Stack 1 — SvelteKit 5 + Rust/Axum + GSAP

**Rationale:** FlowDesk is a tool you'll dogfood daily. SvelteKit 5 is your home stack. Rust/Axum gives sub-millisecond API responses critical for real-time messaging and file operations. GSAP provides the animation quality that makes FlowDesk feel premium — important because the entire value proposition is "look more professional." D3.js handles financial dashboards. This stack gives you maximum velocity and maximum performance.

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CDN / Edge                               │
│              Cloudflare (DNS, DDoS, caching, WAF)                │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
          ┌─────────▼─────────┐ ┌────────▼────────┐
          │   SvelteKit 5     │ │   Rust/Axum     │
          │   (Frontend SSR)  │ │   (API Server)  │
          │   Vercel Edge     │ │   Fly.io        │
          │                   │ │                 │
          │ • Pages/Routes    │ │ • REST API      │
          │ • SSR/ISR         │ │ • WebSocket     │
          │ • Client hydrate  │ │ • File upload   │
          │ • Service Worker  │ │ • AI proxy      │
          └─────────┬─────────┘ └────────┬────────┘
                    │                     │
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
   ┌──────▼──────┐   ┌────────▼────────┐   ┌──────▼──────┐
   │  PostgreSQL  │   │     Redis       │   │     S3      │
   │  (Supabase)  │   │   (Upstash)     │   │ (Cloudflare │
   │              │   │                 │   │    R2)      │
   │ • All data   │   │ • Sessions      │   │             │
   │ • RLS        │   │ • Real-time     │   │ • Files     │
   │ • Full-text  │   │ • Rate limiting │   │ • Assets    │
   │   search     │   │ • Queue         │   │ • Backups   │
   │ • Triggers   │   │ • Cache         │   │             │
   └──────────────┘   └─────────────────┘   └─────────────┘
          │
   ┌──────▼──────┐
   │  External    │
   │  Services    │
   │              │
   │ • Stripe     │
   │ • Resend     │
   │ • OpenAI     │
   │ • Twilio     │
   │ • Zoom API   │
   └──────────────┘
```

### Database Schema (Core Tables)

```
organizations
├── id (uuid, PK)
├── name
├── slug (unique, for subdomain)
├── custom_domain (nullable)
├── brand_settings (jsonb: colors, fonts, logo_url)
├── plan_tier (enum: free, solo, team, agency)
├── stripe_customer_id
├── stripe_subscription_id
├── created_at, updated_at

users
├── id (uuid, PK)
├── organization_id (FK → organizations)
├── email (unique)
├── name
├── avatar_url
├── role (enum: owner, admin, member, contractor)
├── auth_provider (enum: email, google, apple)
├── password_hash (nullable, argon2)
├── totp_secret (nullable)
├── timezone
├── notification_preferences (jsonb)
├── last_seen_at
├── created_at, updated_at

clients
├── id (uuid, PK)
├── organization_id (FK)
├── name
├── email
├── company_name (nullable)
├── phone (nullable)
├── avatar_url (nullable)
├── portal_access (boolean)
├── tags (text[])
├── custom_fields (jsonb)
├── health_score (computed)
├── total_revenue (computed)
├── created_at, updated_at

projects
├── id (uuid, PK)
├── organization_id (FK)
├── client_id (FK → clients)
├── name
├── description (text)
├── status (enum: draft, active, review, complete, archived, paused)
├── project_type (enum: fixed, hourly, retainer)
├── budget_amount (decimal, nullable)
├── budget_hours (decimal, nullable)
├── start_date (date, nullable)
├── due_date (date, nullable)
├── completed_at (timestamp, nullable)
├── template_id (FK, nullable — cloned from)
├── settings (jsonb: visibility, notification rules)
├── created_at, updated_at

tasks
├── id (uuid, PK)
├── project_id (FK → projects)
├── parent_task_id (FK → tasks, nullable — for subtasks)
├── assigned_to (FK → users, nullable)
├── title
├── description (text, nullable)
├── status (enum: todo, in_progress, review, done)
├── priority (enum: none, low, medium, high, urgent)
├── position (integer — for ordering)
├── due_date (date, nullable)
├── estimated_hours (decimal, nullable)
├── is_milestone (boolean, default false)
├── milestone_invoice_trigger (boolean — auto-invoice on complete)
├── depends_on (uuid[], task IDs)
├── tags (text[])
├── created_at, updated_at, completed_at

time_entries
├── id (uuid, PK)
├── organization_id (FK)
├── user_id (FK → users)
├── project_id (FK → projects)
├── task_id (FK → tasks, nullable)
├── description (text, nullable)
├── started_at (timestamp)
├── ended_at (timestamp, nullable — null if timer running)
├── duration_seconds (integer, computed on stop)
├── is_billable (boolean, default true)
├── hourly_rate (decimal — snapshot at entry time)
├── invoiced (boolean, default false)
├── invoice_id (FK → invoices, nullable)
├── created_at

proposals
├── id (uuid, PK)
├── organization_id (FK)
├── client_id (FK → clients)
├── title
├── content (jsonb — structured sections)
├── pricing_options (jsonb — interactive pricing table data)
├── status (enum: draft, sent, viewed, accepted, declined, expired)
├── sent_at (timestamp, nullable)
├── viewed_at (timestamp, nullable)
├── responded_at (timestamp, nullable)
├── expires_at (timestamp, nullable)
├── accepted_option (jsonb, nullable — which pricing option selected)
├── analytics (jsonb — view duration per section)
├── created_at, updated_at

contracts
├── id (uuid, PK)
├── organization_id (FK)
├── client_id (FK → clients)
├── project_id (FK → projects, nullable)
├── proposal_id (FK → proposals, nullable)
├── title
├── content (text — markdown/HTML)
├── variables (jsonb — template variable values)
├── status (enum: draft, sent, signed, expired, cancelled)
├── sent_at, signed_at, expires_at
├── created_at, updated_at

signatures
├── id (uuid, PK)
├── contract_id (FK → contracts)
├── signer_email
├── signer_name
├── signer_role (enum: freelancer, client, witness)
├── signature_data (text — base64 image or typed)
├── signature_type (enum: drawn, typed, uploaded)
├── ip_address (inet)
├── user_agent (text)
├── signed_at (timestamp)
├── certificate_hash (text — SHA-256 of document at signing)

invoices
├── id (uuid, PK)
├── organization_id (FK)
├── client_id (FK → clients)
├── project_id (FK → projects, nullable)
├── invoice_number (text, unique per org)
├── status (enum: draft, sent, viewed, partial, paid, overdue, cancelled, refunded)
├── issue_date (date)
├── due_date (date)
├── currency (text, default 'USD')
├── subtotal (decimal)
├── tax_amount (decimal)
├── discount_amount (decimal)
├── total (decimal)
├── amount_paid (decimal, default 0)
├── notes (text, nullable)
├── terms (text, nullable)
├── is_recurring (boolean)
├── recurring_schedule (jsonb, nullable — interval, next_date)
├── stripe_invoice_id (nullable)
├── sent_at, viewed_at, paid_at
├── created_at, updated_at

invoice_line_items
├── id (uuid, PK)
├── invoice_id (FK → invoices)
├── description (text)
├── quantity (decimal)
├── unit_price (decimal)
├── tax_rate (decimal, default 0)
├── discount_percent (decimal, default 0)
├── amount (decimal, computed)
├── position (integer)
├── time_entry_ids (uuid[] — linked time entries)

payments
├── id (uuid, PK)
├── invoice_id (FK → invoices)
├── amount (decimal)
├── currency (text)
├── method (enum: card, ach, paypal, manual)
├── stripe_payment_intent_id (nullable)
├── status (enum: pending, succeeded, failed, refunded)
├── paid_at (timestamp)
├── metadata (jsonb)

messages
├── id (uuid, PK)
├── organization_id (FK)
├── project_id (FK → projects)
├── sender_id (uuid — user or client)
├── sender_type (enum: user, client)
├── parent_id (FK → messages, nullable — for threads)
├── content (text)
├── content_type (enum: text, voice, system)
├── attachments (jsonb[] — {file_id, name, type, size})
├── is_internal (boolean — team-only if true)
├── read_by (jsonb — {user_id: timestamp})
├── edited_at (timestamp, nullable)
├── created_at

files
├── id (uuid, PK)
├── organization_id (FK)
├── project_id (FK → projects, nullable)
├── uploaded_by (FK → users)
├── name (text)
├── original_name (text)
├── mime_type (text)
├── size_bytes (bigint)
├── storage_key (text — S3/R2 key)
├── version (integer, default 1)
├── parent_file_id (FK → files, nullable — previous version)
├── is_deliverable (boolean)
├── is_watermarked (boolean)
├── download_count (integer, default 0)
├── metadata (jsonb — dimensions, duration, pages, etc.)
├── created_at

bookings
├── id (uuid, PK)
├── organization_id (FK)
├── meeting_type_id (FK → meeting_types)
├── client_id (FK → clients, nullable)
├── assigned_to (FK → users)
├── guest_name (text)
├── guest_email (text)
├── starts_at (timestamp with tz)
├── ends_at (timestamp with tz)
├── timezone (text)
├── status (enum: confirmed, cancelled, completed, no_show)
├── meeting_url (text, nullable)
├── notes (text, nullable)
├── payment_amount (decimal, nullable)
├── payment_status (enum: free, paid, pending)
├── intake_responses (jsonb)
├── created_at

meeting_types
├── id (uuid, PK)
├── organization_id (FK)
├── name (text)
├── description (text)
├── duration_minutes (integer)
├── buffer_minutes (integer, default 0)
├── price (decimal, default 0 — free if 0)
├── color (text)
├── is_active (boolean)
├── availability_rules (jsonb — day/time slots)
├── intake_questions (jsonb[])
├── created_at, updated_at

automation_rules
├── id (uuid, PK)
├── organization_id (FK)
├── name (text)
├── is_active (boolean)
├── trigger_event (text — e.g., 'contract.signed', 'invoice.overdue')
├── conditions (jsonb — filter criteria)
├── actions (jsonb[] — ordered list of actions)
├── last_triggered_at (timestamp, nullable)
├── trigger_count (integer, default 0)
├── created_at, updated_at

audit_log
├── id (uuid, PK)
├── organization_id (FK)
├── user_id (uuid, nullable)
├── action (text — e.g., 'invoice.created', 'contract.signed')
├── entity_type (text)
├── entity_id (uuid)
├── metadata (jsonb — before/after, details)
├── ip_address (inet)
├── user_agent (text)
├── created_at

notifications
├── id (uuid, PK)
├── user_id (FK → users)
├── type (text — e.g., 'payment_received', 'message_new')
├── title (text)
├── body (text)
├── data (jsonb — link targets, entity refs)
├── read_at (timestamp, nullable)
├── channels (text[] — which channels delivered: in_app, email, push, sms)
├── created_at
```

### Row Level Security Policy

Every table gets organization-scoped RLS:
```sql
-- Users can only access data within their organization
CREATE POLICY org_isolation ON projects
  USING (organization_id = current_setting('app.current_org_id')::uuid);

-- Client portal access: clients see only their own projects/invoices/messages
CREATE POLICY client_portal ON projects
  FOR SELECT USING (
    client_id = current_setting('app.current_client_id')::uuid
    AND status != 'draft'
  );
```

### API Architecture (Rust/Axum)

```
backend/src/
├── main.rs                    # Axum server bootstrap
├── config.rs                  # Environment configuration
├── error.rs                   # Unified error types (thiserror)
├── lib.rs                     # Module declarations
│
├── middleware/
│   ├── auth.rs                # JWT validation, session extraction
│   ├── org_context.rs         # Set current org from auth token
│   ├── rate_limit.rs          # Redis-backed rate limiting
│   ├── cors.rs                # CORS configuration
│   └── request_id.rs          # Trace ID injection
│
├── routes/
│   ├── mod.rs                 # Router composition
│   ├── auth.rs                # Login, register, magic link, OAuth
│   ├── organizations.rs       # Org CRUD, branding, plan management
│   ├── clients.rs             # Client CRUD, portal access
│   ├── projects.rs            # Project CRUD, status transitions
│   ├── tasks.rs               # Task CRUD, ordering, dependencies
│   ├── time_entries.rs        # Timer start/stop, manual entry
│   ├── proposals.rs           # Proposal CRUD, send, analytics
│   ├── contracts.rs           # Contract CRUD, signing flow
│   ├── invoices.rs            # Invoice CRUD, send, payment links
│   ├── payments.rs            # Stripe webhooks, payment processing
│   ├── messages.rs            # REST + WebSocket messaging
│   ├── files.rs               # Upload, download, versioning
│   ├── bookings.rs            # Scheduling, calendar sync
│   ├── automations.rs         # Rule CRUD, execution engine
│   ├── ai.rs                  # AI generation endpoints
│   ├── analytics.rs           # Dashboard data aggregation
│   ├── webhooks.rs            # Outbound webhook management
│   └── admin.rs               # Super admin routes
│
├── models/
│   ├── mod.rs
│   ├── user.rs                # User struct, queries
│   ├── organization.rs
│   ├── client.rs
│   ├── project.rs
│   ├── task.rs
│   ├── invoice.rs
│   ├── payment.rs
│   ├── message.rs
│   ├── file.rs
│   └── ...                    # One per domain entity
│
├── services/
│   ├── stripe_service.rs      # Stripe API wrapper
│   ├── email_service.rs       # Resend API (transactional email)
│   ├── ai_service.rs          # OpenAI/Claude API wrapper
│   ├── storage_service.rs     # S3/R2 file operations
│   ├── calendar_service.rs    # Google/Microsoft calendar sync
│   ├── notification_service.rs # Multi-channel notification dispatch
│   ├── pdf_service.rs         # Invoice/contract PDF generation
│   ├── signature_service.rs   # E-signature verification
│   └── automation_engine.rs   # Rule evaluation and execution
│
├── websocket/
│   ├── handler.rs             # WS connection management
│   ├── rooms.rs               # Project-scoped chat rooms
│   └── events.rs              # Event types and serialization
│
└── utils/
    ├── pagination.rs          # Cursor-based pagination
    ├── slugify.rs             # URL slug generation
    ├── crypto.rs              # Hashing, token generation
    └── validation.rs          # Shared validators
```

### Frontend Architecture (SvelteKit 5)

```
frontend/src/
├── app.html                   # Shell HTML
├── app.css                    # Tailwind imports + global styles
├── hooks.server.ts            # Auth middleware, org context
├── hooks.client.ts            # Error tracking, analytics
│
├── lib/
│   ├── api/
│   │   ├── client.ts          # Typed API client (fetch wrapper)
│   │   ├── types.ts           # Shared TypeScript types
│   │   └── endpoints/         # Per-module API functions
│   │       ├── auth.ts
│   │       ├── projects.ts
│   │       ├── invoices.ts
│   │       ├── messages.ts
│   │       └── ...
│   │
│   ├── stores/
│   │   ├── auth.svelte.ts     # Auth state ($state rune)
│   │   ├── notifications.svelte.ts
│   │   ├── realtime.svelte.ts # WebSocket connection state
│   │   └── ui.svelte.ts       # Sidebar, modals, theme
│   │
│   ├── components/
│   │   ├── ui/                # Atomic design system
│   │   │   ├── Button.svelte
│   │   │   ├── Input.svelte
│   │   │   ├── Select.svelte
│   │   │   ├── Modal.svelte
│   │   │   ├── Dropdown.svelte
│   │   │   ├── Toast.svelte
│   │   │   ├── Avatar.svelte
│   │   │   ├── Badge.svelte
│   │   │   ├── DataTable.svelte
│   │   │   ├── EmptyState.svelte
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.svelte
│   │   │   ├── Topbar.svelte
│   │   │   ├── MobileNav.svelte
│   │   │   └── CommandPalette.svelte  # Cmd+K
│   │   │
│   │   ├── projects/
│   │   │   ├── ProjectCard.svelte
│   │   │   ├── TaskBoard.svelte
│   │   │   ├── TaskList.svelte
│   │   │   ├── GanttChart.svelte
│   │   │   ├── TimeTracker.svelte
│   │   │   └── ...
│   │   │
│   │   ├── invoices/
│   │   │   ├── InvoiceBuilder.svelte
│   │   │   ├── InvoicePreview.svelte
│   │   │   ├── PaymentForm.svelte
│   │   │   └── ...
│   │   │
│   │   ├── messages/
│   │   │   ├── ChatWindow.svelte
│   │   │   ├── MessageBubble.svelte
│   │   │   ├── ThreadView.svelte
│   │   │   └── ...
│   │   │
│   │   ├── proposals/
│   │   ├── contracts/
│   │   ├── files/
│   │   ├── scheduling/
│   │   ├── analytics/
│   │   └── ai/
│   │
│   ├── animations/
│   │   ├── gsap-config.ts
│   │   ├── lenis-config.ts
│   │   ├── transitions.ts     # Page transitions
│   │   └── variants.ts        # Reusable animation presets
│   │
│   └── utils/
│       ├── format.ts          # Currency, date, number formatting
│       ├── validation.ts      # Zod schemas (shared with API)
│       ├── permissions.ts     # Role-based UI gating
│       └── constants.ts
│
├── routes/
│   ├── +layout.svelte         # Root layout (auth check)
│   ├── +layout.server.ts      # Session validation
│   ├── +page.svelte           # Landing / marketing (public)
│   │
│   ├── (auth)/
│   │   ├── login/+page.svelte
│   │   ├── register/+page.svelte
│   │   ├── magic-link/+page.svelte
│   │   └── forgot-password/+page.svelte
│   │
│   ├── (app)/                 # Authenticated app shell
│   │   ├── +layout.svelte     # Sidebar + topbar
│   │   ├── dashboard/+page.svelte
│   │   ├── projects/
│   │   │   ├── +page.svelte           # Project list
│   │   │   └── [id]/
│   │   │       ├── +page.svelte       # Project detail
│   │   │       ├── tasks/+page.svelte
│   │   │       ├── files/+page.svelte
│   │   │       ├── messages/+page.svelte
│   │   │       └── settings/+page.svelte
│   │   ├── clients/
│   │   ├── invoices/
│   │   ├── proposals/
│   │   ├── contracts/
│   │   ├── schedule/
│   │   ├── analytics/
│   │   ├── automations/
│   │   ├── team/
│   │   └── settings/
│   │
│   └── portal/                # Client-facing portal (separate layout)
│       ├── +layout.svelte     # Branded portal shell
│       ├── [org_slug]/
│       │   ├── +page.svelte           # Client dashboard
│       │   ├── projects/[id]/+page.svelte
│       │   ├── invoices/+page.svelte
│       │   ├── messages/+page.svelte
│       │   ├── files/+page.svelte
│       │   └── book/+page.svelte      # Scheduling
│       └── sign/[token]/+page.svelte  # Contract signing
```

---

## Development Phases

### Phase 0: Foundation (Week 1-2)

**Goal:** Repo scaffold, CI/CD, design system, auth, and database.

```
Deliverables:
├── Monorepo setup (pnpm workspace)
├── SvelteKit 5 project with TypeScript strict
├── Rust/Axum project with SQLx
├── PostgreSQL schema migration system
├── Tailwind v4 + design tokens (colors, spacing, typography)
├── Core UI components: Button, Input, Select, Modal, Toast, Avatar, Badge
├── Authentication (email/password, magic link, Google OAuth)
├── Organization creation + onboarding flow
├── User roles and permissions system
├── RLS policies on all tables
├── CI pipeline (GitHub Actions: lint, type-check, test, build)
├── Deployment pipeline (Vercel + Fly.io)
├── Error tracking (Sentry)
├── Logging (structured, tracing-subscriber)
```

### Phase 1: Client Portal + Projects (Week 3-5)

**Goal:** Core loop — create clients, create projects, manage tasks, message clients.

```
Deliverables:
├── Client CRUD (add, edit, archive, tags)
├── Client portal setup (subdomain, branding)
├── Client login (magic link, invite flow)
├── Project CRUD (create, templates, status transitions)
├── Task board (Kanban — drag-and-drop with GSAP Flip)
├── Task list view
├── Task CRUD (create, assign, due dates, priorities, subtasks)
├── Milestones
├── Real-time messaging (WebSocket + Redis pub/sub)
├── Message threads, file attachments, read receipts
├── Internal vs client-visible messages
├── Email notification for new messages (Resend)
├── Client dashboard (portal view — their projects, messages)
├── Sidebar navigation + command palette (Cmd+K)
├── Mobile responsive layout
```

### Phase 2: Invoicing & Payments (Week 6-8)

**Goal:** Money flows. Invoicing, payments, financial tracking.

```
Deliverables:
├── Invoice builder (line items, tax, discounts, notes)
├── Invoice templates (3 professional designs)
├── Invoice preview and PDF generation
├── Stripe Connect integration (onboarding, payments)
├── Payment page (branded, hosted)
├── Payment methods: card, ACH, Apple Pay, Google Pay
├── Partial payments and deposits
├── Payment reminders (automated email sequence)
├── Recurring invoices
├── Invoice status tracking (sent → viewed → paid)
├── Payment webhooks (Stripe → update invoice status)
├── Financial dashboard (revenue, outstanding, cash flow)
├── Time tracking (start/stop timer, manual entry)
├── Time entries → invoice line items conversion
├── Retainer billing (hour buckets, usage tracking)
├── Receipt generation on payment
├── Client portal: view invoices, make payments
```

### Phase 3: Proposals & Contracts (Week 9-10)

**Goal:** Win work and get it signed — the pre-project flow.

```
Deliverables:
├── Proposal builder (sections, pricing tables, media embeds)
├── Proposal templates (5 industry starters)
├── Interactive pricing (client selects package/options)
├── Proposal analytics (views, time per section)
├── Proposal → Contract conversion
├── Contract builder (templates, variable insertion, clause library)
├── E-signature system (draw, type, upload)
├── Multi-party signing with order enforcement
├── Certificate of completion (PDF with audit trail)
├── Contract → Project auto-creation on signature
├── Proposal + Contract status tracking
├── Email notifications at each step
├── Client portal: view and sign documents
```

### Phase 4: Files & Deliverables (Week 11-12)

**Goal:** Professional file management and deliverable handoff.

```
Deliverables:
├── File upload system (drag-and-drop, multi-file, progress)
├── Cloudflare R2 storage backend
├── File preview (images, PDFs, video, audio)
├── Version history per file
├── File organization (folders per project)
├── Deliverable packages (group files for client)
├── Watermarked previews (image + PDF)
├── Download gating (payment required)
├── Download tracking and expiring links
├── File comments and annotations (images, PDFs)
├── Client portal: browse files, download, annotate
├── Storage quota management per plan tier
```

### Phase 5: Scheduling & Automation (Week 13-14)

**Goal:** Booking system and workflow automation.

```
Deliverables:
├── Meeting types CRUD (name, duration, price, availability)
├── Public booking page (branded, embeddable)
├── Availability rules (business hours, blocked days, buffer)
├── Google Calendar two-way sync
├── Booking confirmation + reminder emails
├── Video meeting link auto-generation
├── Payment collection for paid consultations
├── Automation engine (trigger → condition → action)
├── Pre-built automation templates (10 common workflows)
├── Automation: contract signed → create project
├── Automation: milestone complete → send invoice
├── Automation: invoice overdue → send reminder
├── Automation: payment received → unlock files
├── Automation: client inactive → send check-in
```

### Phase 6: AI Engine (Week 15-16)

**Goal:** Intelligence layer that saves hours of admin work.

```
Deliverables:
├── AI SOW generation (from intake form / chat summary)
├── AI proposal drafting (from project brief)
├── AI contract generation (from proposal terms)
├── AI invoice descriptions (from time entries)
├── AI communication assistant (smart replies, tone adjustment)
├── AI payment follow-up drafts (escalating urgency)
├── AI client health scoring
├── AI time estimation (based on historical projects)
├── AI revenue forecasting
├── AI document summarization
├── Rate limiting and cost management for AI calls
├── User-facing AI credits per plan tier
```

### Phase 7: Analytics & Team (Week 17-18)

**Goal:** Business intelligence and multi-user collaboration.

```
Deliverables:
├── Business dashboard (D3.js charts)
│   ├── Revenue over time (line chart)
│   ├── Revenue by client (bar chart, Pareto)
│   ├── Outstanding receivables (aging report)
│   ├── Cash flow forecast
│   ├── Utilization rate
│   ├── Effective hourly rate
│   └── Project profitability
├── Client reports (branded PDF export)
├── Team invitation and management
├── Role-based access control (owner, admin, member, contractor)
├── Per-project team access
├── Team utilization dashboard
├── Contractor portal (limited view)
├── Internal team chat (separate from client messages)
├── Capacity planning view
```

### Phase 8: Polish & Launch (Week 19-20)

**Goal:** Production hardening, marketing site, launch.

```
Deliverables:
├── Performance optimization
│   ├── Lighthouse 95+ on all pages
│   ├── Bundle analysis and code splitting
│   ├── Image optimization (WebP, lazy loading)
│   ├── API response time < 50ms (p95)
│   └── WebSocket reconnection handling
├── PWA setup (manifest, service worker, offline support)
├── Onboarding flow (guided setup wizard)
├── Email templates (15+ transactional emails, branded)
├── Landing page / marketing site (with GSAP animations)
├── Pricing page with plan comparison
├── Documentation / help center
├── Stripe billing integration (plan management, upgrades)
├── Legal pages (terms, privacy, DPA)
├── SEO optimization
├── Error boundary + fallback UI on every route
├── E2E tests (Playwright — critical flows)
├── Load testing (k6 — 10K concurrent users)
├── Security audit checklist
├── Beta launch to 50 users
├── Iterate on feedback
├── Public launch
```

---

## Pricing Tiers

| Feature | Free | Solo ($19/mo) | Team ($49/mo) | Agency ($99/mo) |
|---------|------|---------------|---------------|-----------------|
| Clients | 2 | 20 | 100 | Unlimited |
| Projects | 3 | Unlimited | Unlimited | Unlimited |
| Team members | 1 | 1 | 5 | 20 |
| Storage | 500MB | 10GB | 50GB | 200GB |
| Invoicing | 5/mo | Unlimited | Unlimited | Unlimited |
| Proposals | 3 | Unlimited | Unlimited | Unlimited |
| E-signatures | ✗ | ✓ | ✓ | ✓ |
| Scheduling | 1 type | 5 types | Unlimited | Unlimited |
| Automations | ✗ | 5 active | 20 active | Unlimited |
| AI credits | 10/mo | 100/mo | 500/mo | Unlimited |
| Custom domain | ✗ | ✓ | ✓ | ✓ |
| White label | ✗ | ✗ | ✗ | ✓ |
| API access | ✗ | ✗ | ✓ | ✓ |
| Priority support | ✗ | ✗ | ✓ | ✓ |
| Stripe fees | 3% + Stripe | 1% + Stripe | 0.5% + Stripe | 0% + Stripe |

---

## Competitive Moat

1. **All-in-one** — Replaces HoneyBook ($39/mo) + Dubsado ($40/mo) + Calendly ($16/mo) + DocuSign ($15/mo) + Google Drive + Stripe Dashboard = $110+/mo in tools
2. **Client portal** — None of the competitors give clients a branded, unified experience
3. **AI-first** — SOW/proposal/contract generation saves 5+ hours per project
4. **Developer-grade quality** — Built by an engineer who demands Apple-level standards, not a no-code MVP
5. **Automation engine** — Competitors have static workflows; FlowDesk has a programmable automation system
6. **Performance** — Rust backend + SvelteKit = fastest response times in the category
7. **Beautiful animations** — GSAP-powered interactions that make the app feel premium

---

## Stack 2 App Recommendation

After FlowDesk ships, the ideal app for **Stack 2 (Next.js 15 + Go/Fiber + Framer Motion)** is **FieldForge**. Here's why:

- **React Native** shares the React paradigm — when you go mobile-first for tradespeople, you can share component logic and design patterns between Next.js web and React Native mobile
- **Framer Motion** excels at the drag-and-drop calendar, job card animations, and map interactions that FieldForge needs
- **Go/Fiber** handles the real-time GPS routing, push notification dispatch, and concurrent job scheduling that 11M trade workers would generate
- **React Three Fiber** could power the before/after photo comparison slider and eventually AR measurement features (point phone at room → get dimensions)
- **Largest ecosystem** means you can hire React devs when FieldForge scales and you need a team

The consumer/field-service nature of FieldForge (offline-first, GPS, camera, push notifications) maps perfectly to React's mobile ecosystem in a way that Svelte currently can't match.
