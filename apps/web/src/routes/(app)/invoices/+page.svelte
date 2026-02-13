<script lang="ts">
	import { api } from '$lib/api/client';
	import type { Invoice, Client } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let invoices = $state<Invoice[]>([]);
	let loading = $state(true);
	let statusFilter = $state('');
	let page = $state(1);
	let total = $state(0);
	let totalPages = $state(0);
	const pageSize = 25;

	const statusColors: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand'> = {
		draft: 'default',
		sent: 'brand',
		viewed: 'info',
		partial: 'warning',
		paid: 'success',
		overdue: 'error',
		cancelled: 'default',
		refunded: 'default'
	};

	async function loadInvoices() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
		if (statusFilter) params.set('status', statusFilter);

		const result = await api.get<{ data: Invoice[]; pagination: any }>(`/invoices?${params}`);
		loading = false;

		if (result.ok) {
			invoices = result.data.data;
			total = result.data.pagination.total;
			totalPages = result.data.pagination.total_pages;
		}
	}

	async function sendInvoice(id: string) {
		const result = await api.post<{ sent_at: string; payment_url: string }>(`/invoices/${id}/send`);
		if (result.ok) {
			toast({ variant: 'success', title: 'Invoice sent' });
			loadInvoices();
		} else {
			toast({ variant: 'error', title: result.error.message });
		}
	}

	onMount(() => {
		loadInvoices();
	});
</script>

<svelte:head>
	<title>Invoices — FlowDesk</title>
</svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Invoices</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{total} total invoice{total !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold" onclick={() => goto('/invoices/new')}>
			New invoice
		</Button>
	</div>

	<!-- Filters -->
	<div class="mt-4 flex items-center gap-3">
		<div class="w-48">
			<Select
				name="status_filter"
				placeholder="All statuses"
				bind:value={statusFilter}
				options={[
					{ value: '', label: 'All statuses' },
					{ value: 'draft', label: 'Draft' },
					{ value: 'sent', label: 'Sent' },
					{ value: 'viewed', label: 'Viewed' },
					{ value: 'partial', label: 'Partial' },
					{ value: 'paid', label: 'Paid' },
					{ value: 'overdue', label: 'Overdue' },
					{ value: 'cancelled', label: 'Cancelled' }
				]}
				onchange={() => { page = 1; loadInvoices(); }}
			/>
		</div>
	</div>

	<!-- Table -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
		{#if loading}
			<div class="p-6"><Skeleton lines={5} /></div>
		{:else if invoices.length === 0}
			<EmptyState
				icon="ph:invoice-bold"
				title="No invoices yet"
				description="Create your first invoice to start getting paid."
				action={{ label: 'New invoice', onclick: () => goto('/invoices/new') }}
			/>
		{:else}
			<table class="w-full">
				<thead>
					<tr class="border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)]">
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Invoice</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Status</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Issue Date</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Due Date</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Total</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Paid</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]"></th>
					</tr>
				</thead>
				<tbody class="divide-y divide-[var(--color-neutral-100)]">
					{#each invoices as invoice}
						<tr class="hover:bg-[var(--color-neutral-50)] transition-colors cursor-pointer" onclick={() => goto(`/invoices/${invoice.id}`)}>
							<td class="px-4 py-3">
								<p class="text-sm font-medium text-[var(--color-neutral-900)]">{invoice.invoice_number}</p>
								{#if invoice.is_recurring}
									<Badge variant="info" size="sm">Recurring</Badge>
								{/if}
							</td>
							<td class="px-4 py-3">
								<Badge variant={statusColors[invoice.status] ?? 'default'} dot>{invoice.status}</Badge>
							</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">{formatDate(invoice.issue_date)}</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">{formatDate(invoice.due_date)}</td>
							<td class="px-4 py-3 text-right text-sm font-medium text-[var(--color-neutral-900)]">{formatCurrency(invoice.total, invoice.currency)}</td>
							<td class="px-4 py-3 text-right text-sm text-[var(--color-neutral-600)]">{formatCurrency(invoice.amount_paid, invoice.currency)}</td>
							<td class="px-4 py-3 text-right">
								{#if invoice.status === 'draft'}
									<Button variant="primary" size="xs" onclick={(e) => { e.stopPropagation(); sendInvoice(invoice.id); }}>
										Send
									</Button>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			{#if totalPages > 1}
				<div class="flex items-center justify-between border-t border-[var(--color-neutral-200)] px-4 py-3">
					<p class="text-sm text-[var(--color-neutral-500)]">Page {page} of {totalPages}</p>
					<div class="flex gap-2">
						<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => { page--; loadInvoices(); }}>Previous</Button>
						<Button variant="secondary" size="sm" disabled={page >= totalPages} onclick={() => { page++; loadInvoices(); }}>Next</Button>
					</div>
				</div>
			{/if}
		{/if}
	</div>
</div>
