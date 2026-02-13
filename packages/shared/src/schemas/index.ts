import { z } from 'zod';

// ─── Primitives ─────────────────────────────────────────────
export const uuid = z.string().uuid();
export const email = z.string().email().max(255).trim().transform((s) => s.toLowerCase());
export const slug = z.string().min(3).max(63).regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/);
export const url = z.string().url().max(2048);
export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const phoneNumber = z.string().regex(/^\+[1-9]\d{1,14}$/);
export const currency = z.string().length(3).transform((s) => s.toUpperCase());
export const timezone = z.string().min(1).max(64);
export const isoDate = z.string().date();
export const isoDatetime = z.string().datetime({ offset: true });
export const positiveDecimal = z.string().regex(/^\d+(\.\d{1,2})?$/).transform((v) => Number(v));
export const nonNegativeInt = z.number().int().nonnegative();

// ─── Enums ──────────────────────────────────────────────────
export const PlanTier = z.enum(['free', 'solo', 'team', 'agency']);
export const UserRole = z.enum(['owner', 'admin', 'member', 'contractor']);
export const AuthProvider = z.enum(['email', 'google', 'apple']);
export const ProjectStatus = z.enum(['draft', 'active', 'review', 'complete', 'archived', 'paused']);
export const ProjectType = z.enum(['fixed', 'hourly', 'retainer']);
export const TaskStatus = z.enum(['todo', 'in_progress', 'review', 'done']);
export const TaskPriority = z.enum(['none', 'low', 'medium', 'high', 'urgent']);
export const ProposalStatus = z.enum(['draft', 'sent', 'viewed', 'accepted', 'declined', 'expired']);
export const ContractStatus = z.enum(['draft', 'sent', 'signed', 'expired', 'cancelled']);
export const InvoiceStatus = z.enum(['draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded']);
export const PaymentMethod = z.enum(['card', 'ach', 'paypal', 'manual']);
export const PaymentStatus = z.enum(['pending', 'succeeded', 'failed', 'refunded']);
export const MessageContentType = z.enum(['text', 'voice', 'system']);
export const SignatureType = z.enum(['drawn', 'typed', 'uploaded']);
export const BookingStatus = z.enum(['confirmed', 'cancelled', 'completed', 'no_show']);
export const NotificationChannel = z.enum(['in_app', 'email', 'push', 'sms']);

export type PlanTier = z.infer<typeof PlanTier>;
export type UserRole = z.infer<typeof UserRole>;
export type ProjectStatus = z.infer<typeof ProjectStatus>;
export type TaskStatus = z.infer<typeof TaskStatus>;
export type TaskPriority = z.infer<typeof TaskPriority>;
export type InvoiceStatus = z.infer<typeof InvoiceStatus>;
export type PaymentStatus = z.infer<typeof PaymentStatus>;

// ─── Auth Schemas ───────────────────────────────────────────
export const LoginWithEmail = z.object({
  email,
  password: z.string().min(1).max(128),
});
export const RegisterWithEmail = z.object({
  email,
  name: z.string().min(1).max(100).trim(),
  password: z.string().min(8).max(128),
  organization_name: z.string().min(2).max(100).trim(),
});
export const RequestMagicLink = z.object({ email });
export const VerifyMagicLink = z.object({ token: z.string().min(1).max(512) });
export const RefreshToken = z.object({ refresh_token: z.string().min(1) });
export const EnableTOTP = z.object({ totp_code: z.string().length(6).regex(/^\d{6}$/) });

// ─── Organization ───────────────────────────────────────────
export const BrandSettings = z.object({
  primary_color: hexColor.default('#6366f1'),
  secondary_color: hexColor.default('#818cf8'),
  accent_color: hexColor.default('#4f46e5'),
  font_heading: z.string().max(64).default('Plus Jakarta Sans'),
  font_body: z.string().max(64).default('Inter'),
  logo_url: url.nullable().default(null),
  logo_dark_url: url.nullable().default(null),
  favicon_url: url.nullable().default(null),
  og_image_url: url.nullable().default(null),
  welcome_message: z.string().max(500).nullable().default(null),
});
export const CreateOrganization = z.object({
  name: z.string().min(2).max(100).trim(),
  slug,
});
export const UpdateOrganization = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  custom_domain: z.string().max(255).nullable().optional(),
  brand_settings: BrandSettings.partial().optional(),
});

// ─── Client ─────────────────────────────────────────────────
export const CreateClient = z.object({
  name: z.string().min(1).max(100).trim(),
  email,
  company_name: z.string().max(100).trim().nullable().default(null),
  phone: phoneNumber.nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  custom_fields: z.record(z.string(), z.string().max(500)).default({}),
  portal_access: z.boolean().default(true),
});
export const UpdateClient = CreateClient.partial();

// ─── Project ────────────────────────────────────────────────
export const CreateProject = z.object({
  name: z.string().min(1).max(200).trim(),
  client_id: uuid,
  description: z.string().max(10000).default(''),
  project_type: ProjectType.default('fixed'),
  budget_amount: z.number().nonnegative().nullable().default(null),
  budget_hours: z.number().nonnegative().nullable().default(null),
  start_date: isoDate.nullable().default(null),
  due_date: isoDate.nullable().default(null),
  template_id: uuid.nullable().default(null),
});
export const UpdateProject = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  description: z.string().max(10000).optional(),
  status: ProjectStatus.optional(),
  project_type: ProjectType.optional(),
  budget_amount: z.number().nonnegative().nullable().optional(),
  budget_hours: z.number().nonnegative().nullable().optional(),
  start_date: isoDate.nullable().optional(),
  due_date: isoDate.nullable().optional(),
});

// ─── Task ───────────────────────────────────────────────────
export const CreateTask = z.object({
  project_id: uuid,
  title: z.string().min(1).max(300).trim(),
  description: z.string().max(10000).nullable().default(null),
  assigned_to: uuid.nullable().default(null),
  status: TaskStatus.default('todo'),
  priority: TaskPriority.default('none'),
  due_date: isoDate.nullable().default(null),
  estimated_hours: z.number().nonnegative().nullable().default(null),
  parent_task_id: uuid.nullable().default(null),
  is_milestone: z.boolean().default(false),
  milestone_invoice_trigger: z.boolean().default(false),
  depends_on: z.array(uuid).default([]),
  tags: z.array(z.string().max(50)).max(10).default([]),
  position: nonNegativeInt.default(0),
});
export const UpdateTask = CreateTask.omit({ project_id: true }).partial();
export const ReorderTasks = z.object({
  tasks: z.array(z.object({ id: uuid, position: nonNegativeInt, status: TaskStatus.optional() })).min(1),
});

// ─── Time Entry ─────────────────────────────────────────────
export const CreateTimeEntry = z.object({
  project_id: uuid,
  task_id: uuid.nullable().default(null),
  description: z.string().max(500).nullable().default(null),
  started_at: isoDatetime,
  ended_at: isoDatetime.nullable().default(null),
  is_billable: z.boolean().default(true),
  hourly_rate: z.number().nonnegative(),
});
export const StartTimer = z.object({
  project_id: uuid,
  task_id: uuid.nullable().default(null),
  description: z.string().max(500).nullable().default(null),
});
export const StopTimer = z.object({ id: uuid });

// ─── Invoice ────────────────────────────────────────────────
export const InvoiceLineItem = z.object({
  description: z.string().min(1).max(500).trim(),
  quantity: z.number().positive(),
  unit_price: z.number().nonnegative(),
  tax_rate: z.number().min(0).max(100).default(0),
  discount_percent: z.number().min(0).max(100).default(0),
  time_entry_ids: z.array(uuid).default([]),
});
export const CreateInvoice = z.object({
  client_id: uuid,
  project_id: uuid.nullable().default(null),
  issue_date: isoDate,
  due_date: isoDate,
  currency: currency.default('USD'),
  notes: z.string().max(2000).nullable().default(null),
  terms: z.string().max(2000).nullable().default(null),
  line_items: z.array(InvoiceLineItem).min(1).max(100),
  is_recurring: z.boolean().default(false),
  recurring_schedule: z.object({
    interval: z.enum(['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly']),
    end_date: isoDate.nullable().default(null),
  }).nullable().default(null),
});

// ─── Proposal ───────────────────────────────────────────────
export const ProposalSection = z.object({
  id: z.string(), type: z.enum(['cover', 'about', 'scope', 'timeline', 'pricing', 'terms', 'custom']),
  title: z.string().max(200), content: z.string().max(50000), position: nonNegativeInt,
});
export const PricingOption = z.object({
  id: z.string(), name: z.string().max(100), description: z.string().max(500),
  price: z.number().nonnegative(), features: z.array(z.string().max(200)).max(20),
  is_recommended: z.boolean().default(false),
});
export const CreateProposal = z.object({
  client_id: uuid, title: z.string().min(1).max(200).trim(),
  content: z.array(ProposalSection).min(1),
  pricing_options: z.array(PricingOption).min(1).max(5),
  expires_at: isoDatetime.nullable().default(null),
});

// ─── Contract ───────────────────────────────────────────────
export const CreateContract = z.object({
  client_id: uuid, project_id: uuid.nullable().default(null),
  proposal_id: uuid.nullable().default(null),
  title: z.string().min(1).max(200).trim(),
  content: z.string().min(1).max(200000),
  variables: z.record(z.string(), z.string().max(1000)).default({}),
  expires_at: isoDatetime.nullable().default(null),
});
export const SignContract = z.object({
  signer_name: z.string().min(1).max(100).trim(), signer_email: email,
  signature_data: z.string().min(1), signature_type: SignatureType,
});

// ─── Message ────────────────────────────────────────────────
export const SendMessage = z.object({
  project_id: uuid, content: z.string().min(1).max(10000).trim(),
  content_type: MessageContentType.default('text'),
  parent_id: uuid.nullable().default(null), is_internal: z.boolean().default(false),
  attachments: z.array(z.object({ file_id: uuid, name: z.string(), type: z.string(), size: z.number() })).max(10).default([]),
});

// ─── File Upload ────────────────────────────────────────────
export const InitiateUpload = z.object({
  project_id: uuid, filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(127),
  size_bytes: z.number().int().positive().max(104857600),
  is_deliverable: z.boolean().default(false),
});

// ─── Booking ────────────────────────────────────────────────
export const CreateMeetingType = z.object({
  name: z.string().min(1).max(100).trim(), description: z.string().max(1000).default(''),
  duration_minutes: z.number().int().min(5).max(480),
  buffer_minutes: z.number().int().min(0).max(60).default(0),
  price: z.number().nonnegative().default(0), color: hexColor.default('#6366f1'),
  availability_rules: z.array(z.object({
    day: z.number().int().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/),
    end_time: z.string().regex(/^\d{2}:\d{2}$/),
  })).min(1),
  intake_questions: z.array(z.object({
    id: z.string(), question: z.string().max(200),
    type: z.enum(['text', 'textarea', 'select', 'checkbox']),
    required: z.boolean().default(false), options: z.array(z.string()).optional(),
  })).max(10).default([]),
});
export const CreateBooking = z.object({
  meeting_type_id: uuid, guest_name: z.string().min(1).max(100).trim(),
  guest_email: email, starts_at: isoDatetime, timezone,
  intake_responses: z.record(z.string(), z.string().max(1000)).default({}),
});

// ─── Automation ─────────────────────────────────────────────
export const AutomationTrigger = z.enum([
  'contract.signed', 'invoice.sent', 'invoice.viewed', 'invoice.paid', 'invoice.overdue',
  'payment.received', 'payment.failed', 'project.created', 'project.completed',
  'task.completed', 'milestone.reached', 'message.received', 'client.created',
  'client.inactive', 'booking.confirmed', 'booking.cancelled', 'proposal.accepted',
  'proposal.declined', 'file.uploaded',
]);
export const AutomationAction = z.object({
  type: z.enum(['send_email', 'send_sms', 'create_project', 'create_task', 'create_invoice',
    'update_project_status', 'update_task_status', 'send_message', 'unlock_files', 'add_delay', 'webhook']),
  config: z.record(z.string(), z.unknown()), position: nonNegativeInt,
});
export const CreateAutomation = z.object({
  name: z.string().min(1).max(100).trim(), trigger_event: AutomationTrigger,
  conditions: z.record(z.string(), z.unknown()).default({}),
  actions: z.array(AutomationAction).min(1).max(20), is_active: z.boolean().default(true),
});

// ─── Pagination ─────────────────────────────────────────────
export const PaginationParams = z.object({
  cursor: z.string().optional(), limit: z.number().int().min(1).max(100).default(25),
  sort_by: z.string().optional(), sort_direction: z.enum(['asc', 'desc']).default('desc'),
});
