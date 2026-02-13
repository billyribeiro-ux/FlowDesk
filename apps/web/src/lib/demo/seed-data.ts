import type {
	Organization, User, Client, Project, Task, Invoice, InvoiceLineItem,
	TimeEntry, RevenueData, OutstandingData, UtilizationData, ForecastData
} from '$lib/api/types';

// ── Helpers ─────────────────────────────────────────────────────
let _counter = 0;
function uid(): string {
	_counter++;
	return `demo-${_counter.toString(36).padStart(8, '0')}-${Math.random().toString(36).slice(2, 10)}`;
}

function daysAgo(n: number): string {
	const d = new Date();
	d.setDate(d.getDate() - n);
	return d.toISOString();
}

function daysFromNow(n: number): string {
	const d = new Date();
	d.setDate(d.getDate() + n);
	return d.toISOString();
}

function dateOnly(iso: string): string {
	return iso.split('T')[0];
}

// ── IDs ─────────────────────────────────────────────────────────
const ORG_ID = uid();
const USER_ID = uid();

const CLIENT_IDS = { sarah: uid(), marcus: uid(), priya: uid() };
const PROJECT_IDS = { brand: uid(), webapp: uid(), strategy: uid(), portfolio: uid() };

// ── Organization ────────────────────────────────────────────────
export function seedOrganization(): Organization {
	return {
		id: ORG_ID,
		name: 'Acme Design Studio',
		slug: 'acme-design',
		custom_domain: null,
		brand_settings: {
			primary_color: '#4f46e5',
			secondary_color: '#7c3aed',
			accent_color: '#06b6d4',
			logo_url: null,
			font_family: 'Inter'
		},
		plan_tier: 'team',
		created_at: daysAgo(90),
		updated_at: daysAgo(1)
	};
}

// ── User ────────────────────────────────────────────────────────
export function seedUser(): User {
	return {
		id: USER_ID,
		organization_id: ORG_ID,
		email: 'demo@flowdesk.app',
		name: 'Demo User',
		avatar_url: null,
		role: 'owner',
		timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		created_at: daysAgo(90)
	};
}

// ── Clients ─────────────────────────────────────────────────────
export function seedClients(): Client[] {
	return [
		{
			id: CLIENT_IDS.sarah,
			organization_id: ORG_ID,
			name: 'Sarah Chen',
			email: 'sarah@chendesigns.com',
			company_name: 'Chen Creative Co.',
			phone: '+1 (415) 555-0142',
			avatar_url: null,
			portal_access: true,
			tags: ['design', 'retainer'],
			total_revenue: 12500,
			created_at: daysAgo(60),
			updated_at: daysAgo(3)
		},
		{
			id: CLIENT_IDS.marcus,
			organization_id: ORG_ID,
			name: 'Marcus Rivera',
			email: 'marcus@riveradev.io',
			company_name: 'Rivera Development',
			phone: '+1 (512) 555-0198',
			avatar_url: null,
			portal_access: true,
			tags: ['development', 'priority'],
			total_revenue: 28750,
			created_at: daysAgo(45),
			updated_at: daysAgo(1)
		},
		{
			id: CLIENT_IDS.priya,
			organization_id: ORG_ID,
			name: 'Priya Patel',
			email: 'priya@patelbrand.com',
			company_name: 'Patel Brand Strategy',
			phone: '+1 (646) 555-0267',
			avatar_url: null,
			portal_access: false,
			tags: ['strategy', 'high-value'],
			total_revenue: 15000,
			created_at: daysAgo(30),
			updated_at: daysAgo(5)
		}
	];
}

// ── Projects ────────────────────────────────────────────────────
export function seedProjects(): Project[] {
	return [
		{
			id: PROJECT_IDS.brand,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.sarah,
			name: 'Brand Identity Refresh',
			description: 'Complete brand identity overhaul including logo, color palette, typography, and brand guidelines document.',
			status: 'active',
			project_type: 'fixed',
			budget_amount: 8500,
			budget_hours: null,
			start_date: dateOnly(daysAgo(30)),
			due_date: dateOnly(daysFromNow(15)),
			created_at: daysAgo(30),
			updated_at: daysAgo(2)
		},
		{
			id: PROJECT_IDS.webapp,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.marcus,
			name: 'SaaS Dashboard Redesign',
			description: 'Redesign the analytics dashboard for their SaaS platform. Includes user research, wireframes, and hi-fi mockups.',
			status: 'review',
			project_type: 'hourly',
			budget_amount: 15000,
			budget_hours: 120,
			start_date: dateOnly(daysAgo(45)),
			due_date: dateOnly(daysFromNow(5)),
			created_at: daysAgo(45),
			updated_at: daysAgo(1)
		},
		{
			id: PROJECT_IDS.strategy,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.priya,
			name: 'Go-to-Market Strategy',
			description: 'Develop comprehensive go-to-market strategy for new product launch including positioning, messaging, and channel plan.',
			status: 'draft',
			project_type: 'fixed',
			budget_amount: 12000,
			budget_hours: null,
			start_date: dateOnly(daysFromNow(7)),
			due_date: dateOnly(daysFromNow(60)),
			created_at: daysAgo(5),
			updated_at: daysAgo(5)
		},
		{
			id: PROJECT_IDS.portfolio,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.sarah,
			name: 'Portfolio Website',
			description: 'Design and develop a portfolio website showcasing recent work with CMS integration.',
			status: 'complete',
			project_type: 'fixed',
			budget_amount: 4000,
			budget_hours: null,
			start_date: dateOnly(daysAgo(60)),
			due_date: dateOnly(daysAgo(15)),
			created_at: daysAgo(60),
			updated_at: daysAgo(15)
		}
	];
}

// ── Tasks ───────────────────────────────────────────────────────
export function seedTasks(): Task[] {
	const now = new Date().toISOString();
	return [
		// Brand Identity Refresh tasks
		{ id: uid(), project_id: PROJECT_IDS.brand, parent_task_id: null, assigned_to: USER_ID, title: 'Research & mood board', description: 'Gather inspiration and create mood boards for client review', status: 'done', priority: 'high', position: 0, due_date: dateOnly(daysAgo(20)), estimated_hours: 4, is_milestone: false, tags: ['research'], created_at: daysAgo(28), updated_at: daysAgo(22) },
		{ id: uid(), project_id: PROJECT_IDS.brand, parent_task_id: null, assigned_to: USER_ID, title: 'Logo concepts (3 directions)', description: 'Create three distinct logo concepts based on approved mood board', status: 'done', priority: 'high', position: 1, due_date: dateOnly(daysAgo(14)), estimated_hours: 8, is_milestone: false, tags: ['design'], created_at: daysAgo(22), updated_at: daysAgo(15) },
		{ id: uid(), project_id: PROJECT_IDS.brand, parent_task_id: null, assigned_to: USER_ID, title: 'Color palette & typography', description: 'Define primary, secondary, and accent colors with type scale', status: 'in_progress', priority: 'medium', position: 2, due_date: dateOnly(daysFromNow(3)), estimated_hours: 6, is_milestone: false, tags: ['design'], created_at: daysAgo(14), updated_at: daysAgo(1) },
		{ id: uid(), project_id: PROJECT_IDS.brand, parent_task_id: null, assigned_to: USER_ID, title: 'Brand guidelines document', description: 'Compile comprehensive brand guidelines PDF', status: 'todo', priority: 'medium', position: 3, due_date: dateOnly(daysFromNow(12)), estimated_hours: 10, is_milestone: true, tags: ['deliverable'], created_at: daysAgo(14), updated_at: daysAgo(14) },

		// SaaS Dashboard tasks
		{ id: uid(), project_id: PROJECT_IDS.webapp, parent_task_id: null, assigned_to: USER_ID, title: 'User interviews (5 sessions)', description: 'Conduct user interviews with current dashboard users', status: 'done', priority: 'high', position: 0, due_date: dateOnly(daysAgo(30)), estimated_hours: 10, is_milestone: false, tags: ['research'], created_at: daysAgo(42), updated_at: daysAgo(30) },
		{ id: uid(), project_id: PROJECT_IDS.webapp, parent_task_id: null, assigned_to: USER_ID, title: 'Wireframes & user flows', description: 'Low-fidelity wireframes for all dashboard views', status: 'done', priority: 'high', position: 1, due_date: dateOnly(daysAgo(20)), estimated_hours: 16, is_milestone: false, tags: ['design'], created_at: daysAgo(30), updated_at: daysAgo(20) },
		{ id: uid(), project_id: PROJECT_IDS.webapp, parent_task_id: null, assigned_to: USER_ID, title: 'Hi-fi mockups', description: 'High-fidelity designs for all screens with interactive prototype', status: 'review', priority: 'high', position: 2, due_date: dateOnly(daysFromNow(2)), estimated_hours: 24, is_milestone: true, tags: ['design', 'deliverable'], created_at: daysAgo(20), updated_at: daysAgo(1) },
		{ id: uid(), project_id: PROJECT_IDS.webapp, parent_task_id: null, assigned_to: USER_ID, title: 'Design system components', description: 'Build reusable component library in Figma', status: 'in_progress', priority: 'medium', position: 3, due_date: dateOnly(daysFromNow(5)), estimated_hours: 12, is_milestone: false, tags: ['design'], created_at: daysAgo(10), updated_at: daysAgo(1) },

		// Go-to-Market tasks
		{ id: uid(), project_id: PROJECT_IDS.strategy, parent_task_id: null, assigned_to: USER_ID, title: 'Competitive analysis', description: 'Analyze top 5 competitors positioning and messaging', status: 'todo', priority: 'high', position: 0, due_date: dateOnly(daysFromNow(14)), estimated_hours: 8, is_milestone: false, tags: ['research'], created_at: daysAgo(5), updated_at: daysAgo(5) },
		{ id: uid(), project_id: PROJECT_IDS.strategy, parent_task_id: null, assigned_to: USER_ID, title: 'Positioning framework', description: 'Develop unique positioning and value proposition', status: 'todo', priority: 'high', position: 1, due_date: dateOnly(daysFromNow(25)), estimated_hours: 12, is_milestone: true, tags: ['strategy'], created_at: daysAgo(5), updated_at: daysAgo(5) },

		// Portfolio Website tasks
		{ id: uid(), project_id: PROJECT_IDS.portfolio, parent_task_id: null, assigned_to: USER_ID, title: 'Design mockups', description: null, status: 'done', priority: 'high', position: 0, due_date: dateOnly(daysAgo(40)), estimated_hours: 12, is_milestone: false, tags: ['design'], created_at: daysAgo(55), updated_at: daysAgo(40) },
		{ id: uid(), project_id: PROJECT_IDS.portfolio, parent_task_id: null, assigned_to: USER_ID, title: 'Development & CMS setup', description: null, status: 'done', priority: 'high', position: 1, due_date: dateOnly(daysAgo(20)), estimated_hours: 20, is_milestone: true, tags: ['development'], created_at: daysAgo(40), updated_at: daysAgo(20) },
	];
}

// ── Invoices ────────────────────────────────────────────────────
const INV_IDS = { paid: uid(), sent: uid(), draft: uid() };

export function seedInvoices(): Invoice[] {
	return [
		{
			id: INV_IDS.paid,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.sarah,
			project_id: PROJECT_IDS.portfolio,
			invoice_number: 'INV-2025-001',
			status: 'paid',
			issue_date: dateOnly(daysAgo(20)),
			due_date: dateOnly(daysAgo(5)),
			currency: 'USD',
			subtotal: 4000,
			tax_amount: 0,
			discount_amount: 0,
			total: 4000,
			amount_paid: 4000,
			notes: 'Thank you for your business!',
			terms: 'Net 15',
			is_recurring: false,
			created_at: daysAgo(20),
			updated_at: daysAgo(8)
		},
		{
			id: INV_IDS.sent,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.marcus,
			project_id: PROJECT_IDS.webapp,
			invoice_number: 'INV-2025-002',
			status: 'sent',
			issue_date: dateOnly(daysAgo(10)),
			due_date: dateOnly(daysFromNow(20)),
			currency: 'USD',
			subtotal: 7500,
			tax_amount: 375,
			discount_amount: 0,
			total: 7875,
			amount_paid: 0,
			notes: 'First milestone payment — wireframes & user research complete.',
			terms: 'Net 30',
			is_recurring: false,
			created_at: daysAgo(10),
			updated_at: daysAgo(10)
		},
		{
			id: INV_IDS.draft,
			organization_id: ORG_ID,
			client_id: CLIENT_IDS.priya,
			project_id: PROJECT_IDS.strategy,
			invoice_number: 'INV-2025-003',
			status: 'draft',
			issue_date: dateOnly(new Date().toISOString()),
			due_date: dateOnly(daysFromNow(30)),
			currency: 'USD',
			subtotal: 6000,
			tax_amount: 0,
			discount_amount: 600,
			total: 5400,
			amount_paid: 0,
			notes: 'Project kickoff deposit — 50% of total.',
			terms: 'Net 30. 10% early bird discount applied.',
			is_recurring: false,
			created_at: daysAgo(2),
			updated_at: daysAgo(2)
		}
	];
}

export function seedInvoiceLineItems(): InvoiceLineItem[] {
	return [
		{ id: uid(), invoice_id: INV_IDS.paid, description: 'Portfolio website design & development', quantity: 1, unit_price: 4000, tax_rate: 0, discount_percent: 0, line_total: 4000, position: 0 },
		{ id: uid(), invoice_id: INV_IDS.sent, description: 'User research — 5 interview sessions', quantity: 5, unit_price: 500, tax_rate: 5, discount_percent: 0, line_total: 2625, position: 0 },
		{ id: uid(), invoice_id: INV_IDS.sent, description: 'Wireframes & user flow diagrams', quantity: 1, unit_price: 5000, tax_rate: 5, discount_percent: 0, line_total: 5250, position: 1 },
		{ id: uid(), invoice_id: INV_IDS.draft, description: 'Competitive analysis & market research', quantity: 1, unit_price: 3000, tax_rate: 0, discount_percent: 10, line_total: 2700, position: 0 },
		{ id: uid(), invoice_id: INV_IDS.draft, description: 'Positioning framework & messaging', quantity: 1, unit_price: 3000, tax_rate: 0, discount_percent: 10, line_total: 2700, position: 1 },
	];
}

// ── Time Entries ────────────────────────────────────────────────
export function seedTimeEntries(): TimeEntry[] {
	const entries: TimeEntry[] = [];

	// Past entries spread across last 14 days
	const work = [
		{ proj: PROJECT_IDS.brand, desc: 'Logo concept sketches', hours: 3.5, daysBack: 12, billable: true },
		{ proj: PROJECT_IDS.brand, desc: 'Client feedback call', hours: 1, daysBack: 10, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'User interview — participant 3', hours: 1.5, daysBack: 9, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'Wireframe iteration', hours: 4, daysBack: 8, billable: true },
		{ proj: PROJECT_IDS.brand, desc: 'Color palette exploration', hours: 2.5, daysBack: 7, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'Hi-fi mockup — overview page', hours: 5, daysBack: 6, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'Hi-fi mockup — detail views', hours: 4.5, daysBack: 5, billable: true },
		{ proj: PROJECT_IDS.brand, desc: 'Typography selection', hours: 2, daysBack: 4, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'Prototype interactions', hours: 3, daysBack: 3, billable: true },
		{ proj: PROJECT_IDS.webapp, desc: 'Design system — button & input components', hours: 3.5, daysBack: 2, billable: true },
		{ proj: PROJECT_IDS.brand, desc: 'Admin / internal planning', hours: 1, daysBack: 2, billable: false },
		{ proj: PROJECT_IDS.webapp, desc: 'Design system — card & table components', hours: 4, daysBack: 1, billable: true },
	];

	for (const w of work) {
		const start = new Date();
		start.setDate(start.getDate() - w.daysBack);
		start.setHours(9 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60), 0, 0);
		const durationSec = Math.round(w.hours * 3600);
		const end = new Date(start.getTime() + durationSec * 1000);

		entries.push({
			id: uid(),
			organization_id: ORG_ID,
			project_id: w.proj,
			task_id: null,
			user_id: USER_ID,
			description: w.desc,
			started_at: start.toISOString(),
			ended_at: end.toISOString(),
			duration_seconds: durationSec,
			is_billable: w.billable,
			hourly_rate: 125,
			created_at: start.toISOString()
		});
	}

	return entries;
}

// Running timer (started ~22 min ago)
export function seedRunningTimer(): TimeEntry {
	const start = new Date();
	start.setMinutes(start.getMinutes() - 22);
	return {
		id: uid(),
		organization_id: ORG_ID,
		project_id: PROJECT_IDS.brand,
		task_id: null,
		user_id: USER_ID,
		description: 'Color palette refinement',
		started_at: start.toISOString(),
		ended_at: null,
		duration_seconds: null,
		is_billable: true,
		hourly_rate: 125,
		created_at: start.toISOString()
	};
}

// ── Messages ────────────────────────────────────────────────────
export interface DemoMessage {
	id: string;
	thread_id: string;
	thread_name: string;
	sender_name: string;
	sender_is_client: boolean;
	content: string;
	created_at: string;
}

export function seedMessages(): DemoMessage[] {
	const threads = [
		{ id: uid(), name: 'Brand Identity — Sarah Chen' },
		{ id: uid(), name: 'Dashboard Redesign — Marcus Rivera' },
		{ id: uid(), name: 'Go-to-Market — Priya Patel' },
		{ id: uid(), name: 'Portfolio Feedback — Sarah Chen' },
		{ id: uid(), name: 'Invoice Question — Marcus Rivera' },
	];

	return [
		{ id: uid(), thread_id: threads[0].id, thread_name: threads[0].name, sender_name: 'Sarah Chen', sender_is_client: true, content: 'Love the direction of concept B! Can we explore warmer tones for the accent color?', created_at: daysAgo(2) },
		{ id: uid(), thread_id: threads[0].id, thread_name: threads[0].name, sender_name: 'Demo User', sender_is_client: false, content: 'Absolutely! I\'ll put together a warm palette variation by tomorrow. Thinking coral or amber tones.', created_at: daysAgo(2) },
		{ id: uid(), thread_id: threads[0].id, thread_name: threads[0].name, sender_name: 'Sarah Chen', sender_is_client: true, content: 'Amber sounds perfect — very on-brand for us. Looking forward to seeing it!', created_at: daysAgo(1) },

		{ id: uid(), thread_id: threads[1].id, thread_name: threads[1].name, sender_name: 'Marcus Rivera', sender_is_client: true, content: 'The wireframes look great. Quick question — can we add a real-time notification panel to the sidebar?', created_at: daysAgo(3) },
		{ id: uid(), thread_id: threads[1].id, thread_name: threads[1].name, sender_name: 'Demo User', sender_is_client: false, content: 'Good idea! I\'ll add that to the hi-fi phase. It fits well with the activity feed we discussed.', created_at: daysAgo(3) },
		{ id: uid(), thread_id: threads[1].id, thread_name: threads[1].name, sender_name: 'Marcus Rivera', sender_is_client: true, content: 'Perfect. Also, the team loved the data visualization approach. Let\'s keep that direction.', created_at: daysAgo(1) },

		{ id: uid(), thread_id: threads[2].id, thread_name: threads[2].name, sender_name: 'Priya Patel', sender_is_client: true, content: 'Hi! Just confirming we\'re kicking off next week. I\'ll send over the competitor list by Friday.', created_at: daysAgo(4) },
		{ id: uid(), thread_id: threads[2].id, thread_name: threads[2].name, sender_name: 'Demo User', sender_is_client: false, content: 'Sounds great, Priya. I\'ve drafted the project timeline — take a look when you get a chance.', created_at: daysAgo(4) },

		{ id: uid(), thread_id: threads[3].id, thread_name: threads[3].name, sender_name: 'Sarah Chen', sender_is_client: true, content: 'The portfolio site looks amazing! One small tweak — can we make the project thumbnails slightly larger on mobile?', created_at: daysAgo(16) },
		{ id: uid(), thread_id: threads[3].id, thread_name: threads[3].name, sender_name: 'Demo User', sender_is_client: false, content: 'Done! Updated the responsive breakpoint. Should look much better now on phones.', created_at: daysAgo(15) },

		{ id: uid(), thread_id: threads[4].id, thread_name: threads[4].name, sender_name: 'Marcus Rivera', sender_is_client: true, content: 'Got the invoice — looks good. We\'ll process payment by end of week.', created_at: daysAgo(8) },
		{ id: uid(), thread_id: threads[4].id, thread_name: threads[4].name, sender_name: 'Demo User', sender_is_client: false, content: 'Thanks Marcus! No rush — the due date is in 20 days. Let me know if you have any questions.', created_at: daysAgo(8) },
	];
}

// ── Proposals ───────────────────────────────────────────────────
export interface DemoProposal {
	id: string;
	organization_id: string;
	client_id: string;
	client_name: string;
	title: string;
	status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';
	total: number;
	valid_until: string;
	created_at: string;
}

export function seedProposals(): DemoProposal[] {
	return [
		{
			id: uid(), organization_id: ORG_ID, client_id: CLIENT_IDS.marcus,
			client_name: 'Marcus Rivera',
			title: 'SaaS Dashboard Redesign — Phase 2',
			status: 'accepted', total: 15000,
			valid_until: dateOnly(daysAgo(5)),
			created_at: daysAgo(50)
		},
		{
			id: uid(), organization_id: ORG_ID, client_id: CLIENT_IDS.priya,
			client_name: 'Priya Patel',
			title: 'Go-to-Market Strategy & Launch Plan',
			status: 'sent', total: 12000,
			valid_until: dateOnly(daysFromNow(14)),
			created_at: daysAgo(7)
		}
	];
}

// ── File Placeholders ───────────────────────────────────────────
export interface DemoFile {
	id: string;
	name: string;
	type: string;
	size: number;
	project_id: string;
	uploaded_by: string;
	created_at: string;
	thumbnail_color: string;
}

export function seedFiles(): DemoFile[] {
	return [
		{ id: uid(), name: 'brand-guidelines-v2.pdf', type: 'application/pdf', size: 4_200_000, project_id: PROJECT_IDS.brand, uploaded_by: USER_ID, created_at: daysAgo(3), thumbnail_color: '#ef4444' },
		{ id: uid(), name: 'logo-concepts.fig', type: 'application/figma', size: 12_800_000, project_id: PROJECT_IDS.brand, uploaded_by: USER_ID, created_at: daysAgo(14), thumbnail_color: '#a855f7' },
		{ id: uid(), name: 'dashboard-wireframes.fig', type: 'application/figma', size: 8_500_000, project_id: PROJECT_IDS.webapp, uploaded_by: USER_ID, created_at: daysAgo(20), thumbnail_color: '#a855f7' },
		{ id: uid(), name: 'user-research-notes.docx', type: 'application/docx', size: 245_000, project_id: PROJECT_IDS.webapp, uploaded_by: USER_ID, created_at: daysAgo(30), thumbnail_color: '#3b82f6' },
		{ id: uid(), name: 'portfolio-screenshot.png', type: 'image/png', size: 1_800_000, project_id: PROJECT_IDS.portfolio, uploaded_by: USER_ID, created_at: daysAgo(16), thumbnail_color: '#22c55e' },
	];
}

// ── Analytics ───────────────────────────────────────────────────
export function seedRevenue(): RevenueData {
	return {
		total: 56250,
		by_period: [
			{ date: '2025-07', amount: 4200 },
			{ date: '2025-08', amount: 6800 },
			{ date: '2025-09', amount: 8500 },
			{ date: '2025-10', amount: 9200 },
			{ date: '2025-11', amount: 12050 },
			{ date: '2025-12', amount: 15500 }
		],
		by_client: [
			{ client_id: CLIENT_IDS.marcus, name: 'Marcus Rivera', amount: 28750 },
			{ client_id: CLIENT_IDS.priya, name: 'Priya Patel', amount: 15000 },
			{ client_id: CLIENT_IDS.sarah, name: 'Sarah Chen', amount: 12500 }
		]
	};
}

export function seedOutstanding(): OutstandingData {
	return {
		total: 13275,
		aging: {
			current: 7875,
			'1_30': 5400,
			'31_60': 0,
			'61_90': 0,
			'90_plus': 0
		}
	};
}

export function seedUtilization(): UtilizationData {
	return {
		billable_hours: 34.5,
		total_hours: 38,
		rate: 90.8,
		effective_hourly_rate: 125
	};
}

export function seedForecast(): ForecastData {
	return {
		next_30_days: 7875,
		next_60_days: 13275,
		next_90_days: 13275,
		recurring_monthly: 0
	};
}

export { ORG_ID, USER_ID, CLIENT_IDS, PROJECT_IDS, INV_IDS };
