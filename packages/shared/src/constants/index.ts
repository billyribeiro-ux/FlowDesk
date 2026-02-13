// ─── Plan Limits ────────────────────────────────────────────

export const PLAN_LIMITS = {
  free: { clients: 2, projects: 3, storage_mb: 500, invoices_per_month: 5, ai_credits: 10, team_members: 1 },
  solo: { clients: 20, projects: -1, storage_mb: 10240, invoices_per_month: -1, ai_credits: 100, team_members: 1 },
  team: { clients: 100, projects: -1, storage_mb: 51200, invoices_per_month: -1, ai_credits: 500, team_members: 5 },
  agency: { clients: -1, projects: -1, storage_mb: 204800, invoices_per_month: -1, ai_credits: -1, team_members: 20 },
} as const;

// -1 means unlimited

// ─── Status Colors ──────────────────────────────────────────

export const PROJECT_STATUS_COLORS = {
  draft: 'neutral',
  active: 'brand',
  review: 'warning',
  complete: 'success',
  archived: 'neutral',
  paused: 'warning',
} as const;

export const TASK_STATUS_COLORS = {
  todo: 'neutral',
  in_progress: 'brand',
  review: 'warning',
  done: 'success',
} as const;

export const INVOICE_STATUS_COLORS = {
  draft: 'neutral',
  sent: 'info',
  viewed: 'info',
  partial: 'warning',
  paid: 'success',
  overdue: 'error',
  cancelled: 'neutral',
  refunded: 'warning',
} as const;

export const TASK_PRIORITY_COLORS = {
  none: 'neutral',
  low: 'info',
  medium: 'warning',
  high: 'error',
  urgent: 'error',
} as const;

// ─── App Constants ──────────────────────────────────────────

export const APP_NAME = 'FlowDesk';
export const APP_DESCRIPTION = 'The operating system for independent professionals';

export const MAX_FILE_SIZE_BYTES = 104857600; // 100MB

export const ALLOWED_MIME_TYPES = [
  'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf',
  'video/mp4', 'video/quicktime',
  'audio/mpeg', 'audio/wav',
  'application/zip',
  'text/plain', 'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
] as const;

// ─── Error Codes ────────────────────────────────────────────

export const ERROR_CODES = {
  // Auth
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  INVALID_OR_EXPIRED_TOKEN: 'INVALID_OR_EXPIRED_TOKEN',
  INVALID_TOTP_CODE: 'INVALID_TOTP_CODE',
  EMAIL_EXISTS: 'EMAIL_EXISTS',

  // General
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  CONFLICT: 'CONFLICT',
  UNPROCESSABLE_ENTITY: 'UNPROCESSABLE_ENTITY',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  NETWORK_ERROR: 'NETWORK_ERROR',

  // Rate limiting
  RATE_LIMITED: 'RATE_LIMITED',
  AI_CREDITS_EXHAUSTED: 'AI_CREDITS_EXHAUSTED',

  // Business logic
  PLAN_LIMIT_REACHED: 'PLAN_LIMIT_REACHED',
  CLIENT_EMAIL_EXISTS: 'CLIENT_EMAIL_EXISTS',
  SLUG_TAKEN: 'SLUG_TAKEN',
  ALREADY_MEMBER: 'ALREADY_MEMBER',
  STORAGE_LIMIT_REACHED: 'STORAGE_LIMIT_REACHED',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
