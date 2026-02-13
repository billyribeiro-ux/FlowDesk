<script lang="ts">
	import { page } from '$app/stores';
	import { api } from '$lib/api/client';
	import type { InvoiceWithItems } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let invoice = $state<InvoiceWithItems | null>(null);
	let loading = $state(true);
	let sendLoading = $state(false);

	const invoiceId = $derived($page.params.id);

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

	async function loadInvoice() {
		loading = true;
		const result = await api.get<InvoiceWithItems>(`/invoices/${invoiceId}`);
		loading = false;
		if (result.ok) invoice = result.data;
	}

	async function handleSend() {
		sendLoading = true;
		const result = await api.post<{ sent_at: string; payment_url: string }>(`/invoices/${invoiceId}/send`);
		sendLoading = false;
		if (result.ok) {
			toast({ variant: 'success', title: 'Invoice sent' });
			loadInvoice();
		} else {
			toast({ variant: 'error', title: result.error.message });
		}
	}

	async function handleRemind() {
		const result = await api.post(`/invoices/${invoiceId}/remind`);
		if (result.ok) {
			toast({ variant: 'success', title: 'Reminder sent' });
		}
	}

	async function handleDelete() {
		const result = await api.delete(`/invoices/${invoiceId}`);
		if (result.ok) {
			toast({ variant: 'success', title: 'Invoice deleted' });
			goto('/invoices');
		} else {
			toast({ variant: 'error', title: result.error.message });
		}
	}

	onMount(() => loadInvoice());
</script>

<svelte:head>
	<title>{invoice?.invoice_number ?? 'Invoice'} — FlowDesk</title>
</svelte:head>

<div class="max-w-4xl">
	<Breadcrumbs items={[{ label: 'Invoices', href: '/invoices' }, { label: invoice?.invoice_number ?? 'Loading...' }]} />

	{#if loading}
		<div class="mt-6"><Skeleton variant="rectangular" height="400px" /></div>
	{:else if invoice}
		<!-- Header -->
		<div class="mt-4 flex items-start justify-between">
			<div>
				<div class="flex items-center gap-3">
					<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">{invoice.invoice_number}</h1>
					<Badge variant={statusColors[invoice.status] ?? 'default'}>{invoice.status}</Badge>
				</div>
				<p class="mt-1 text-sm text-[var(--color-neutral-500)]">
					Issued {formatDate(invoice.issue_date)} · Due {formatDate(invoice.due_date)}
				</p>
			</div>
			<div class="flex gap-2">
				{#if invoice.status === 'draft'}
					<Button variant="primary" size="sm" icon="ph:paper-plane-right-bold" loading={sendLoading} onclick={handleSend}>Send</Button>
					<Button variant="danger" size="sm" icon="ph:trash-bold" onclick={handleDelete}>Delete</Button>
				{:else if ['sent', 'viewed', 'partial', 'overdue'].includes(invoice.status)}
					<Button variant="secondary" size="sm" icon="ph:bell-bold" onclick={handleRemind}>Remind</Button>
				{/if}
			</div>
		</div>

		<!-- Invoice preview -->
		<div class="mt-6 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white">
			<!-- Summary stats -->
			<div class="grid grid-cols-3 gap-4 border-b border-[var(--color-neutral-200)] p-6">
				<div>
					<p class="text-sm text-[var(--color-neutral-500)]">Total</p>
					<p class="mt-1 text-2xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(invoice.total, invoice.currency)}</p>
				</div>
				<div>
					<p class="text-sm text-[var(--color-neutral-500)]">Paid</p>
					<p class="mt-1 text-2xl font-bold text-green-600">{formatCurrency(invoice.amount_paid, invoice.currency)}</p>
				</div>
				<div>
					<p class="text-sm text-[var(--color-neutral-500)]">Balance Due</p>
					<p class="mt-1 text-2xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(invoice.total - invoice.amount_paid, invoice.currency)}</p>
				</div>
			</div>

			<!-- Line items -->
			<div class="p-6">
				<h3 class="text-sm font-semibold uppercase tracking-wider text-[var(--color-neutral-500)]">Line Items</h3>
				<table class="mt-3 w-full">
					<thead>
						<tr class="border-b border-[var(--color-neutral-100)]">
							<th class="pb-2 text-left text-xs font-medium text-[var(--color-neutral-500)]">Description</th>
							<th class="pb-2 text-right text-xs font-medium text-[var(--color-neutral-500)]">Qty</th>
							<th class="pb-2 text-right text-xs font-medium text-[var(--color-neutral-500)]">Price</th>
							<th class="pb-2 text-right text-xs font-medium text-[var(--color-neutral-500)]">Tax</th>
							<th class="pb-2 text-right text-xs font-medium text-[var(--color-neutral-500)]">Total</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[var(--color-neutral-50)]">
						{#each invoice.line_items as item}
							<tr>
								<td class="py-2.5 text-sm text-[var(--color-neutral-900)]">{item.description}</td>
								<td class="py-2.5 text-right text-sm text-[var(--color-neutral-600)]">{item.quantity}</td>
								<td class="py-2.5 text-right text-sm text-[var(--color-neutral-600)]">{formatCurrency(item.unit_price, invoice.currency)}</td>
								<td class="py-2.5 text-right text-sm text-[var(--color-neutral-500)]">{item.tax_rate}%</td>
								<td class="py-2.5 text-right text-sm font-medium text-[var(--color-neutral-900)]">{formatCurrency(item.line_total, invoice.currency)}</td>
							</tr>
						{/each}
					</tbody>
				</table>

				<!-- Totals -->
				<div class="mt-4 flex justify-end">
					<div class="w-64 space-y-1.5">
						<div class="flex justify-between text-sm">
							<span class="text-[var(--color-neutral-500)]">Subtotal</span>
							<span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
						</div>
						{#if invoice.discount_amount > 0}
							<div class="flex justify-between text-sm">
								<span class="text-[var(--color-neutral-500)]">Discount</span>
								<span class="text-green-600">-{formatCurrency(invoice.discount_amount, invoice.currency)}</span>
							</div>
						{/if}
						{#if invoice.tax_amount > 0}
							<div class="flex justify-between text-sm">
								<span class="text-[var(--color-neutral-500)]">Tax</span>
								<span>{formatCurrency(invoice.tax_amount, invoice.currency)}</span>
							</div>
						{/if}
						<div class="flex justify-between border-t border-[var(--color-neutral-200)] pt-1.5 font-semibold">
							<span>Total</span>
							<span>{formatCurrency(invoice.total, invoice.currency)}</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Notes & Terms -->
			{#if invoice.notes || invoice.terms}
				<div class="border-t border-[var(--color-neutral-200)] p-6">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{#if invoice.notes}
							<div>
								<h4 class="text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-500)]">Notes</h4>
								<p class="mt-1 text-sm text-[var(--color-neutral-700)]">{invoice.notes}</p>
							</div>
						{/if}
						{#if invoice.terms}
							<div>
								<h4 class="text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-500)]">Terms</h4>
								<p class="mt-1 text-sm text-[var(--color-neutral-700)]">{invoice.terms}</p>
							</div>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>
