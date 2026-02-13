import type { ApiErrorDetail } from '$lib/api/client';
import {
	getDemo, persistDemo, trackDemoAction,
	demoToastEmail, demoToastStripe, demoToastFiles
} from './store.svelte';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiErrorDetail };

function ok<T>(data: T): ApiResult<T> {
	trackDemoAction();
	persistDemo();
	return { ok: true, data };
}

function err(code: string, message: string): ApiResult<never> {
	return { ok: false, error: { code, message, request_id: 'demo' } };
}

function uid(): string {
	return `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function paginate<T>(items: T[], params: URLSearchParams): { data: T[]; pagination: { page: number; page_size: number; total: number; total_pages: number } } {
	const page = Math.max(1, parseInt(params.get('page') ?? '1'));
	const pageSize = Math.min(100, Math.max(1, parseInt(params.get('page_size') ?? '25')));
	const total = items.length;
	const totalPages = Math.ceil(total / pageSize);
	const start = (page - 1) * pageSize;
	return {
		data: items.slice(start, start + pageSize),
		pagination: { page, page_size: pageSize, total, total_pages: totalPages }
	};
}

// ── Route matcher ───────────────────────────────────────────────
export function demoRequest<T>(method: string, path: string, body?: unknown): ApiResult<T> {
	const s = getDemo();
	const [pathPart, queryString] = path.split('?');
	const params = new URLSearchParams(queryString ?? '');
	const segments = pathPart.replace(/^\//, '').split('/');

	// ── Clients ─────────────────────────────────────────────
	if (segments[0] === 'clients') {
		if (method === 'GET' && segments.length === 1) {
			const search = params.get('search')?.toLowerCase();
			let filtered = [...s.clients];
			if (search) filtered = filtered.filter(c => c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search));
			return ok(paginate(filtered, params)) as ApiResult<T>;
		}
		if (method === 'POST' && segments.length === 1) {
			const b = body as any;
			const client = {
				id: uid(), organization_id: s.organization.id,
				name: b.name, email: b.email,
				company_name: b.company_name ?? null, phone: b.phone ?? null,
				avatar_url: null, portal_access: false, tags: b.tags ?? [],
				total_revenue: 0,
				created_at: new Date().toISOString(), updated_at: new Date().toISOString()
			};
			s.clients.unshift(client);
			return ok(client) as ApiResult<T>;
		}
		if (segments.length === 2) {
			const id = segments[1];
			const idx = s.clients.findIndex(c => c.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Client not found') as ApiResult<T>;
			if (method === 'GET') return ok(s.clients[idx]) as ApiResult<T>;
			if (method === 'PATCH') {
				Object.assign(s.clients[idx], body, { updated_at: new Date().toISOString() });
				return ok(s.clients[idx]) as ApiResult<T>;
			}
			if (method === 'DELETE') {
				s.clients.splice(idx, 1);
				return ok(undefined) as ApiResult<T>;
			}
		}
	}

	// ── Projects ────────────────────────────────────────────
	if (segments[0] === 'projects') {
		if (method === 'GET' && segments.length === 1) {
			const search = params.get('search')?.toLowerCase();
			const status = params.get('status');
			let filtered = [...s.projects];
			if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
			if (status) filtered = filtered.filter(p => p.status === status);
			return ok(paginate(filtered, params)) as ApiResult<T>;
		}
		if (method === 'POST' && segments.length === 1) {
			const b = body as any;
			const project = {
				id: uid(), organization_id: s.organization.id,
				client_id: b.client_id, name: b.name, description: b.description ?? '',
				status: b.status ?? 'draft', project_type: b.project_type ?? 'fixed',
				budget_amount: b.budget_amount ?? null, budget_hours: b.budget_hours ?? null,
				start_date: b.start_date ?? null, due_date: b.due_date ?? null,
				created_at: new Date().toISOString(), updated_at: new Date().toISOString()
			};
			s.projects.unshift(project);
			return ok(project) as ApiResult<T>;
		}
		if (segments.length === 2) {
			const id = segments[1];
			const idx = s.projects.findIndex(p => p.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Project not found') as ApiResult<T>;
			if (method === 'GET') return ok(s.projects[idx]) as ApiResult<T>;
			if (method === 'PATCH') {
				Object.assign(s.projects[idx], body, { updated_at: new Date().toISOString() });
				return ok(s.projects[idx]) as ApiResult<T>;
			}
			if (method === 'DELETE') {
				s.projects.splice(idx, 1);
				return ok(undefined) as ApiResult<T>;
			}
		}
	}

	// ── Time Entries ────────────────────────────────────────
	if (segments[0] === 'time-entries') {
		if (method === 'GET' && segments.length === 1) {
			const projectId = params.get('project_id');
			let filtered = [...s.timeEntries];
			if (projectId) filtered = filtered.filter(t => t.project_id === projectId);
			filtered.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
			return ok(paginate(filtered, params)) as ApiResult<T>;
		}
		if (method === 'POST' && segments.length === 1) {
			const b = body as any;
			const entry = {
				id: uid(), organization_id: s.organization.id,
				project_id: b.project_id, task_id: b.task_id ?? null, user_id: s.user.id,
				description: b.description ?? null,
				started_at: b.started_at, ended_at: b.ended_at ?? null,
				duration_seconds: b.ended_at ? Math.round((new Date(b.ended_at).getTime() - new Date(b.started_at).getTime()) / 1000) : null,
				is_billable: b.is_billable ?? true, hourly_rate: b.hourly_rate ?? 125,
				created_at: new Date().toISOString()
			};
			s.timeEntries.unshift(entry);
			return ok(entry) as ApiResult<T>;
		}
		if (segments[1] === 'start' && method === 'POST') {
			if (s.runningTimer) return err('TIMER_ALREADY_RUNNING', 'You already have a running timer.') as ApiResult<T>;
			const b = body as any;
			const entry = {
				id: uid(), organization_id: s.organization.id,
				project_id: b.project_id, task_id: b.task_id ?? null, user_id: s.user.id,
				description: b.description ?? null,
				started_at: new Date().toISOString(), ended_at: null,
				duration_seconds: null, is_billable: true, hourly_rate: 125,
				created_at: new Date().toISOString()
			};
			s.runningTimer = entry;
			return ok(entry) as ApiResult<T>;
		}
		if (segments[1] === 'running' && method === 'GET') {
			return ok(s.runningTimer) as ApiResult<T>;
		}
		if (segments.length === 3 && segments[2] === 'stop' && method === 'POST') {
			const id = segments[1];
			if (!s.runningTimer || s.runningTimer.id !== id) return err('NOT_FOUND', 'Running timer not found') as ApiResult<T>;
			const now = new Date().toISOString();
			s.runningTimer.ended_at = now;
			s.runningTimer.duration_seconds = Math.round((new Date(now).getTime() - new Date(s.runningTimer.started_at).getTime()) / 1000);
			const stopped = { ...s.runningTimer };
			s.timeEntries.unshift(stopped);
			s.runningTimer = null;
			return ok(stopped) as ApiResult<T>;
		}
		if (segments.length === 2 && method === 'PATCH') {
			const id = segments[1];
			const idx = s.timeEntries.findIndex(t => t.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Time entry not found') as ApiResult<T>;
			Object.assign(s.timeEntries[idx], body);
			return ok(s.timeEntries[idx]) as ApiResult<T>;
		}
		if (segments.length === 2 && method === 'DELETE') {
			const id = segments[1];
			const idx = s.timeEntries.findIndex(t => t.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Time entry not found') as ApiResult<T>;
			s.timeEntries.splice(idx, 1);
			return ok(undefined) as ApiResult<T>;
		}
	}

	// ── Invoices ────────────────────────────────────────────
	if (segments[0] === 'invoices') {
		if (method === 'GET' && segments.length === 1) {
			const status = params.get('status');
			let filtered = [...s.invoices];
			if (status) filtered = filtered.filter(i => i.status === status);
			filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
			return ok(paginate(filtered, params)) as ApiResult<T>;
		}
		if (method === 'POST' && segments.length === 1) {
			const b = body as any;
			const items = (b.line_items ?? []) as any[];
			let subtotal = 0, totalTax = 0, totalDiscount = 0;
			const lineItems: any[] = [];
			for (let i = 0; i < items.length; i++) {
				const li = items[i];
				const lineSub = (li.quantity ?? 1) * (li.unit_price ?? 0);
				const disc = lineSub * ((li.discount_percent ?? 0) / 100);
				const tax = (lineSub - disc) * ((li.tax_rate ?? 0) / 100);
				subtotal += lineSub;
				totalDiscount += disc;
				totalTax += tax;
				lineItems.push({
					id: uid(), invoice_id: '', description: li.description,
					quantity: li.quantity ?? 1, unit_price: li.unit_price ?? 0,
					tax_rate: li.tax_rate ?? 0, discount_percent: li.discount_percent ?? 0,
					line_total: lineSub - disc + tax, position: i
				});
			}
			const total = subtotal - totalDiscount + totalTax;
			const seq = s.invoices.length + 1;
			const invoice = {
				id: uid(), organization_id: s.organization.id,
				client_id: b.client_id, project_id: b.project_id ?? null,
				invoice_number: `INV-2025-${String(seq).padStart(3, '0')}`,
				status: 'draft' as const, issue_date: b.issue_date, due_date: b.due_date,
				currency: b.currency ?? 'USD', subtotal, tax_amount: totalTax,
				discount_amount: totalDiscount, total, amount_paid: 0,
				notes: b.notes ?? null, terms: b.terms ?? null,
				is_recurring: b.is_recurring ?? false,
				created_at: new Date().toISOString(), updated_at: new Date().toISOString()
			};
			for (const li of lineItems) li.invoice_id = invoice.id;
			s.invoices.unshift(invoice);
			s.lineItems.push(...lineItems);
			return ok({ ...invoice, line_items: lineItems }) as ApiResult<T>;
		}
		if (segments.length === 2) {
			const id = segments[1];
			const idx = s.invoices.findIndex(i => i.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Invoice not found') as ApiResult<T>;
			if (method === 'GET') {
				const items = s.lineItems.filter(li => li.invoice_id === id).sort((a, b) => a.position - b.position);
				return ok({ ...s.invoices[idx], line_items: items }) as ApiResult<T>;
			}
			if (method === 'PATCH') {
				Object.assign(s.invoices[idx], body, { updated_at: new Date().toISOString() });
				return ok(s.invoices[idx]) as ApiResult<T>;
			}
			if (method === 'DELETE') {
				s.invoices.splice(idx, 1);
				s.lineItems = s.lineItems.filter(li => li.invoice_id !== id);
				return ok(undefined) as ApiResult<T>;
			}
		}
		if (segments.length === 3 && segments[2] === 'send' && method === 'POST') {
			const id = segments[1];
			const idx = s.invoices.findIndex(i => i.id === id);
			if (idx === -1) return err('NOT_FOUND', 'Invoice not found') as ApiResult<T>;
			s.invoices[idx].status = 'sent';
			demoToastEmail();
			return ok({ sent_at: new Date().toISOString(), payment_url: `/demo/pay/${id}` }) as ApiResult<T>;
		}
		if (segments.length === 3 && segments[2] === 'remind' && method === 'POST') {
			demoToastEmail();
			return ok({ message: 'Reminder sent' }) as ApiResult<T>;
		}
		if (segments.length === 3 && segments[2] === 'payment-link' && method === 'GET') {
			return ok({ url: `/demo/pay/${segments[1]}`, expires_at: new Date(Date.now() + 30 * 86400000).toISOString() }) as ApiResult<T>;
		}
	}

	// ── Payments ────────────────────────────────────────────
	if (segments[0] === 'payments') {
		if (segments[1] === 'create-intent' && method === 'POST') {
			demoToastStripe();
			return ok({ client_secret: 'demo_secret', payment_intent_id: 'pi_demo' }) as ApiResult<T>;
		}
		if (method === 'GET' && segments.length === 1) {
			return ok(paginate([], params)) as ApiResult<T>;
		}
	}

	// ── Analytics ───────────────────────────────────────────
	if (segments[0] === 'analytics') {
		if (segments[1] === 'revenue') return ok(s.revenue) as ApiResult<T>;
		if (segments[1] === 'outstanding') return ok(s.outstanding) as ApiResult<T>;
		if (segments[1] === 'utilization') return ok(s.utilization) as ApiResult<T>;
		if (segments[1] === 'forecast') return ok(s.forecast) as ApiResult<T>;
	}

	// ── Auth (demo stubs) ───────────────────────────────────
	if (segments[0] === 'auth') {
		if (segments[1] === 'logout') {
			return ok({ message: 'Logged out' }) as ApiResult<T>;
		}
		if (segments[1] === 'refresh') {
			return ok({ access_token: 'demo_token' }) as ApiResult<T>;
		}
	}

	// ── Fallback ────────────────────────────────────────────
	console.warn(`[Demo API] Unhandled: ${method} ${path}`);
	return ok(null) as ApiResult<T>;
}
