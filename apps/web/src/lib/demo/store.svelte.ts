import type {
	Organization, User, Client, Project, Task, Invoice, InvoiceLineItem,
	TimeEntry, RevenueData, OutstandingData, UtilizationData, ForecastData
} from '$lib/api/types';
import {
	seedOrganization, seedUser, seedClients, seedProjects, seedTasks,
	seedInvoices, seedInvoiceLineItems, seedTimeEntries, seedRunningTimer,
	seedMessages, seedProposals, seedFiles, seedRevenue, seedOutstanding,
	seedUtilization, seedForecast,
	type DemoMessage, type DemoProposal, type DemoFile
} from './seed-data';
import { toast } from '$lib/stores/toast.svelte';

// ── Session cookie helpers ──────────────────────────────────────
const COOKIE_NAME = 'demo_session_id';
const STORAGE_KEY = 'flowdesk_demo_state';
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function getSessionId(): string | null {
	if (typeof document === 'undefined') return null;
	const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
	return match ? decodeURIComponent(match[1]) : null;
}

function setSessionCookie(id: string) {
	if (typeof document === 'undefined') return;
	const expires = new Date(Date.now() + TTL_MS).toUTCString();
	document.cookie = `${COOKIE_NAME}=${encodeURIComponent(id)}; path=/; expires=${expires}; SameSite=Lax`;
}

// ── Demo state ──────────────────────────────────────────────────
export interface DemoState {
	initialized: boolean;
	sessionId: string;
	createdAt: number;
	actionCount: number;
	ctaShownCount: number;
	organization: Organization;
	user: User;
	clients: Client[];
	projects: Project[];
	tasks: Task[];
	invoices: Invoice[];
	lineItems: InvoiceLineItem[];
	timeEntries: TimeEntry[];
	runningTimer: TimeEntry | null;
	messages: DemoMessage[];
	proposals: DemoProposal[];
	files: DemoFile[];
	revenue: RevenueData;
	outstanding: OutstandingData;
	utilization: UtilizationData;
	forecast: ForecastData;
}

const demoState: DemoState = $state({
	initialized: false,
	sessionId: '',
	createdAt: 0,
	actionCount: 0,
	ctaShownCount: 0,
	organization: {} as Organization,
	user: {} as User,
	clients: [],
	projects: [],
	tasks: [],
	invoices: [],
	lineItems: [],
	timeEntries: [],
	runningTimer: null,
	messages: [],
	proposals: [],
	files: [],
	revenue: {} as RevenueData,
	outstanding: {} as OutstandingData,
	utilization: {} as UtilizationData,
	forecast: {} as ForecastData
});

export function getDemo(): DemoState {
	return demoState;
}

export function isDemoMode(): boolean {
	return demoState.initialized;
}

// ── Initialize / restore ────────────────────────────────────────
export function initDemo() {
	if (demoState.initialized) return;

	// Try to restore from sessionStorage
	const existingId = getSessionId();
	if (existingId && typeof sessionStorage !== 'undefined') {
		try {
			const raw = sessionStorage.getItem(STORAGE_KEY);
			if (raw) {
				const saved = JSON.parse(raw);
				if (saved.sessionId === existingId && Date.now() - saved.createdAt < TTL_MS) {
					Object.assign(demoState, saved);
					demoState.initialized = true;
					// Re-create running timer if it was present
					if (demoState.runningTimer) {
						// Keep it — it's still in memory
					}
					return;
				}
			}
		} catch {
			// Corrupted — regenerate
		}
	}

	// Fresh seed
	const sessionId = crypto.randomUUID();
	setSessionCookie(sessionId);

	demoState.sessionId = sessionId;
	demoState.createdAt = Date.now();
	demoState.actionCount = 0;
	demoState.ctaShownCount = 0;
	demoState.organization = seedOrganization();
	demoState.user = seedUser();
	demoState.clients = seedClients();
	demoState.projects = seedProjects();
	demoState.tasks = seedTasks();
	demoState.invoices = seedInvoices();
	demoState.lineItems = seedInvoiceLineItems();
	demoState.timeEntries = seedTimeEntries();
	demoState.runningTimer = seedRunningTimer();
	demoState.messages = seedMessages();
	demoState.proposals = seedProposals();
	demoState.files = seedFiles();
	demoState.revenue = seedRevenue();
	demoState.outstanding = seedOutstanding();
	demoState.utilization = seedUtilization();
	demoState.forecast = seedForecast();
	demoState.initialized = true;

	persistDemo();
}

// ── Persist to sessionStorage ───────────────────────────────────
export function persistDemo() {
	if (typeof sessionStorage === 'undefined') return;
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(demoState));
	} catch {
		// Storage full — ignore
	}
}

// ── Action tracking + CTA toasts ────────────────────────────────
const MAX_CTA_TOASTS = 3;
const CTA_INTERVAL = 5;

export function trackDemoAction() {
	demoState.actionCount++;
	persistDemo();

	if (
		demoState.actionCount % CTA_INTERVAL === 0 &&
		demoState.ctaShownCount < MAX_CTA_TOASTS
	) {
		demoState.ctaShownCount++;
		toast({
			variant: 'info',
			title: 'Like what you see?',
			description: 'Create your free account →',
			duration: 6000,
			action: {
				label: 'Sign up free',
				onclick: () => {
					if (typeof window !== 'undefined') window.location.href = '/register';
				}
			}
		});
	}
}

// ── Demo restriction toasts ─────────────────────────────────────
export function demoToastEmail() {
	toast({
		variant: 'info',
		title: 'Demo mode',
		description: 'In the live app, this would email the client.',
		duration: 4000
	});
}

export function demoToastStripe() {
	toast({
		variant: 'info',
		title: 'Demo mode',
		description: 'Payment processing available on real accounts.',
		duration: 4000
	});
}

export function demoToastFiles() {
	toast({
		variant: 'info',
		title: 'Demo mode',
		description: 'File storage available on real accounts.',
		duration: 4000
	});
}
