import type { z } from 'zod';
import type * as schemas from '../schemas/index.js';

// ─── Inferred Types from Zod Schemas ────────────────────────

// Auth
export type LoginWithEmail = z.infer<typeof schemas.LoginWithEmail>;
export type RegisterWithEmail = z.infer<typeof schemas.RegisterWithEmail>;
export type RequestMagicLink = z.infer<typeof schemas.RequestMagicLink>;
export type VerifyMagicLink = z.infer<typeof schemas.VerifyMagicLink>;
export type RefreshToken = z.infer<typeof schemas.RefreshToken>;
export type EnableTOTP = z.infer<typeof schemas.EnableTOTP>;

// Organization
export type BrandSettings = z.infer<typeof schemas.BrandSettings>;
export type CreateOrganization = z.infer<typeof schemas.CreateOrganization>;
export type UpdateOrganization = z.infer<typeof schemas.UpdateOrganization>;

// Client
export type CreateClient = z.infer<typeof schemas.CreateClient>;
export type UpdateClient = z.infer<typeof schemas.UpdateClient>;

// Project
export type CreateProject = z.infer<typeof schemas.CreateProject>;
export type UpdateProject = z.infer<typeof schemas.UpdateProject>;

// Task
export type CreateTask = z.infer<typeof schemas.CreateTask>;
export type UpdateTask = z.infer<typeof schemas.UpdateTask>;
export type ReorderTasks = z.infer<typeof schemas.ReorderTasks>;

// Time Entry
export type CreateTimeEntry = z.infer<typeof schemas.CreateTimeEntry>;
export type StartTimer = z.infer<typeof schemas.StartTimer>;
export type StopTimer = z.infer<typeof schemas.StopTimer>;

// Invoice
export type InvoiceLineItem = z.infer<typeof schemas.InvoiceLineItem>;
export type CreateInvoice = z.infer<typeof schemas.CreateInvoice>;

// Proposal
export type ProposalSection = z.infer<typeof schemas.ProposalSection>;
export type PricingOption = z.infer<typeof schemas.PricingOption>;
export type CreateProposal = z.infer<typeof schemas.CreateProposal>;

// Contract
export type CreateContract = z.infer<typeof schemas.CreateContract>;
export type SignContract = z.infer<typeof schemas.SignContract>;

// Message
export type SendMessage = z.infer<typeof schemas.SendMessage>;

// File
export type InitiateUpload = z.infer<typeof schemas.InitiateUpload>;

// Booking
export type CreateMeetingType = z.infer<typeof schemas.CreateMeetingType>;
export type CreateBooking = z.infer<typeof schemas.CreateBooking>;

// Automation
export type AutomationAction = z.infer<typeof schemas.AutomationAction>;
export type CreateAutomation = z.infer<typeof schemas.CreateAutomation>;

// Pagination
export type PaginationParams = z.infer<typeof schemas.PaginationParams>;

// ─── Entity Types (database row shapes) ─────────────────────

export interface Organization {
  id: string;
  name: string;
  slug: string;
  custom_domain: string | null;
  brand_settings: BrandSettings;
  plan_tier: schemas.PlanTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_connect_account_id: string | null;
  payment_setup_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  organization_id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  role: schemas.UserRole;
  auth_provider: z.infer<typeof schemas.AuthProvider>;
  totp_enabled: boolean;
  timezone: string;
  notification_preferences: Record<string, boolean>;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  portal_access: boolean;
  tags: string[];
  custom_fields: Record<string, string>;
  health_score: number | null;
  total_revenue: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  organization_id: string;
  client_id: string;
  name: string;
  description: string;
  status: schemas.ProjectStatus;
  project_type: z.infer<typeof schemas.ProjectType>;
  budget_amount: number | null;
  budget_hours: number | null;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  template_id: string | null;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  parent_task_id: string | null;
  assigned_to: string | null;
  title: string;
  description: string | null;
  status: schemas.TaskStatus;
  priority: schemas.TaskPriority;
  position: number;
  due_date: string | null;
  estimated_hours: number | null;
  is_milestone: boolean;
  milestone_invoice_trigger: boolean;
  depends_on: string[];
  tags: string[];
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface TimeEntry {
  id: string;
  organization_id: string;
  user_id: string;
  project_id: string;
  task_id: string | null;
  description: string | null;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  is_billable: boolean;
  hourly_rate: number;
  invoiced: boolean;
  invoice_id: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  organization_id: string;
  client_id: string;
  project_id: string | null;
  invoice_number: string;
  status: schemas.InvoiceStatus;
  issue_date: string;
  due_date: string;
  currency: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total: number;
  amount_paid: number;
  notes: string | null;
  terms: string | null;
  is_recurring: boolean;
  recurring_schedule: Record<string, unknown> | null;
  stripe_invoice_id: string | null;
  sent_at: string | null;
  viewed_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  currency: string;
  method: z.infer<typeof schemas.PaymentMethod>;
  stripe_payment_intent_id: string | null;
  status: schemas.PaymentStatus;
  paid_at: string | null;
  metadata: Record<string, unknown>;
}

export interface Message {
  id: string;
  organization_id: string;
  project_id: string;
  sender_id: string;
  sender_type: 'user' | 'client';
  parent_id: string | null;
  content: string;
  content_type: z.infer<typeof schemas.MessageContentType>;
  attachments: Array<{ file_id: string; name: string; type: string; size: number }>;
  is_internal: boolean;
  read_by: Record<string, string>;
  edited_at: string | null;
  created_at: string;
}

export interface Proposal {
  id: string;
  organization_id: string;
  client_id: string;
  title: string;
  content: ProposalSection[];
  pricing_options: PricingOption[];
  status: z.infer<typeof schemas.ProposalStatus>;
  sent_at: string | null;
  viewed_at: string | null;
  responded_at: string | null;
  expires_at: string | null;
  accepted_option: PricingOption | null;
  analytics: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: string;
  organization_id: string;
  client_id: string;
  project_id: string | null;
  proposal_id: string | null;
  title: string;
  content: string;
  variables: Record<string, string>;
  status: z.infer<typeof schemas.ContractStatus>;
  sent_at: string | null;
  signed_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Signature {
  id: string;
  contract_id: string;
  signer_email: string;
  signer_name: string;
  signer_role: 'freelancer' | 'client' | 'witness';
  signature_data: string;
  signature_type: z.infer<typeof schemas.SignatureType>;
  ip_address: string;
  user_agent: string;
  signed_at: string;
  certificate_hash: string;
}

export interface FileRecord {
  id: string;
  organization_id: string;
  project_id: string | null;
  uploaded_by: string;
  name: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  storage_key: string;
  version: number;
  parent_file_id: string | null;
  is_deliverable: boolean;
  is_watermarked: boolean;
  download_count: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface MeetingType {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  duration_minutes: number;
  buffer_minutes: number;
  price: number;
  color: string;
  is_active: boolean;
  availability_rules: Array<{ day: number; start_time: string; end_time: string }>;
  intake_questions: Array<{ id: string; question: string; type: string; required: boolean; options?: string[] }>;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  organization_id: string;
  meeting_type_id: string;
  client_id: string | null;
  assigned_to: string;
  guest_name: string;
  guest_email: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  status: z.infer<typeof schemas.BookingStatus>;
  meeting_url: string | null;
  notes: string | null;
  payment_amount: number | null;
  payment_status: 'free' | 'paid' | 'pending';
  intake_responses: Record<string, string>;
  created_at: string;
}

export interface AutomationRule {
  id: string;
  organization_id: string;
  name: string;
  is_active: boolean;
  trigger_event: string;
  conditions: Record<string, unknown>;
  actions: AutomationAction[];
  last_triggered_at: string | null;
  trigger_count: number;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: string | null;
  channels: string[];
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  organization_id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// ─── API Response Types ─────────────────────────────────────

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
  request_id: string;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export interface PaginationMeta {
  cursor: string | null;
  has_more: boolean;
  total?: number;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };
