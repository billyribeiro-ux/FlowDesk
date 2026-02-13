export const APP_NAME = 'FlowDesk';
export const APP_DESCRIPTION = 'The operating system for independent professionals';

export const PROJECT_STATUSES = ['draft', 'active', 'review', 'complete', 'archived', 'paused'] as const;
export const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
export const TASK_PRIORITIES = ['none', 'low', 'medium', 'high', 'urgent'] as const;
export const INVOICE_STATUSES = ['draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded'] as const;
export const USER_ROLES = ['owner', 'admin', 'member', 'contractor'] as const;
export const PLAN_TIERS = ['free', 'solo', 'team', 'agency'] as const;
