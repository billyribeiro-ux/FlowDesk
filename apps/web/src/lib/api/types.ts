export type PlanTier = 'free' | 'solo' | 'team' | 'agency';
export type UserRole = 'owner' | 'admin' | 'member' | 'contractor';
export type AuthProvider = 'email' | 'google' | 'apple';
export type ProjectStatus = 'draft' | 'active' | 'review' | 'complete' | 'archived' | 'paused';
export type ProjectType = 'fixed' | 'hourly' | 'retainer';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'none' | 'low' | 'medium' | 'high' | 'urgent';
export type InvoiceStatus =
	| 'draft'
	| 'sent'
	| 'viewed'
	| 'partial'
	| 'paid'
	| 'overdue'
	| 'cancelled'
	| 'refunded';
export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';
export type ContractStatus = 'draft' | 'sent' | 'signed' | 'expired' | 'cancelled';

export interface Organization {
	id: string;
	name: string;
	slug: string;
	custom_domain: string | null;
	brand_settings: BrandSettings;
	plan_tier: PlanTier;
	created_at: string;
	updated_at: string;
}

export interface BrandSettings {
	primary_color: string;
	secondary_color: string;
	accent_color: string;
	logo_url: string | null;
	font_family: string | null;
}

export interface User {
	id: string;
	organization_id: string;
	email: string;
	name: string;
	avatar_url: string | null;
	role: UserRole;
	timezone: string;
	created_at: string;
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
	status: ProjectStatus;
	project_type: ProjectType;
	budget_amount: number | null;
	budget_hours: number | null;
	start_date: string | null;
	due_date: string | null;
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
	status: TaskStatus;
	priority: TaskPriority;
	position: number;
	due_date: string | null;
	estimated_hours: number | null;
	is_milestone: boolean;
	tags: string[];
	created_at: string;
	updated_at: string;
}

export interface Invoice {
	id: string;
	organization_id: string;
	client_id: string;
	project_id: string | null;
	invoice_number: string;
	status: InvoiceStatus;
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
	created_at: string;
	updated_at: string;
}

export interface InvoiceLineItem {
	id: string;
	invoice_id: string;
	description: string;
	quantity: number;
	unit_price: number;
	tax_rate: number;
	discount_percent: number;
	line_total: number;
	position: number;
}

export interface InvoiceWithItems extends Invoice {
	line_items: InvoiceLineItem[];
}

export type PaymentMethod = 'card' | 'ach' | 'paypal' | 'manual';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';

export interface Payment {
	id: string;
	organization_id: string;
	invoice_id: string;
	amount: number;
	currency: string;
	payment_method: PaymentMethod;
	status: PaymentStatus;
	stripe_payment_intent_id: string | null;
	paid_at: string | null;
	created_at: string;
}

export interface TimeEntry {
	id: string;
	organization_id: string;
	project_id: string;
	task_id: string | null;
	user_id: string;
	description: string | null;
	started_at: string;
	ended_at: string | null;
	duration_seconds: number | null;
	is_billable: boolean;
	hourly_rate: number;
	created_at: string;
}

export interface RevenueData {
	total: number;
	by_period: Array<{ date: string; amount: number }>;
	by_client: Array<{ client_id: string; name: string; amount: number }>;
}

export interface OutstandingData {
	total: number;
	aging: {
		current: number;
		'1_30': number;
		'31_60': number;
		'61_90': number;
		'90_plus': number;
	};
}

export interface UtilizationData {
	billable_hours: number;
	total_hours: number;
	rate: number;
	effective_hourly_rate: number;
}

export interface ForecastData {
	next_30_days: number;
	next_60_days: number;
	next_90_days: number;
	recurring_monthly: number;
}
