<script lang="ts">
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';
	import type { Client, Project, InvoiceWithItems } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatCurrency } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let clients = $state<Client[]>([]);
	let projects = $state<Project[]>([]);
	let loading = $state(false);

	let clientId = $state('');
	let projectId = $state('');
	let issueDate = $state(new Date().toISOString().split('T')[0]);
	let dueDate = $state('');
	let currency = $state('USD');
	let notes = $state('');
	let terms = $state('');

	interface LineItem {
		description: string;
		quantity: string;
		unit_price: string;
		tax_rate: string;
		discount_percent: string;
	}

	let lineItems = $state<LineItem[]>([
		{ description: '', quantity: '1', unit_price: '', tax_rate: '0', discount_percent: '0' }
	]);

	function addLineItem() {
		lineItems.push({ description: '', quantity: '1', unit_price: '', tax_rate: '0', discount_percent: '0' });
	}

	function removeLineItem(index: number) {
		if (lineItems.length > 1) {
			lineItems.splice(index, 1);
		}
	}

	const subtotal = $derived(
		lineItems.reduce((sum, item) => {
			return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
		}, 0)
	);

	const totalDiscount = $derived(
		lineItems.reduce((sum, item) => {
			const lineSub = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
			return sum + lineSub * ((parseFloat(item.discount_percent) || 0) / 100);
		}, 0)
	);

	const totalTax = $derived(
		lineItems.reduce((sum, item) => {
			const lineSub = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
			const discount = lineSub * ((parseFloat(item.discount_percent) || 0) / 100);
			return sum + (lineSub - discount) * ((parseFloat(item.tax_rate) || 0) / 100);
		}, 0)
	);

	const total = $derived(subtotal - totalDiscount + totalTax);

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();

		if (!clientId) {
			toast({ variant: 'warning', title: 'Select a client' });
			return;
		}
		if (lineItems.some((li) => !li.description || !li.unit_price)) {
			toast({ variant: 'warning', title: 'Fill in all line item details' });
			return;
		}

		loading = true;

		const result = await api.post<InvoiceWithItems>('/invoices', {
			client_id: clientId,
			project_id: projectId || null,
			issue_date: issueDate,
			due_date: dueDate,
			currency,
			notes: notes || null,
			terms: terms || null,
			line_items: lineItems.map((li) => ({
				description: li.description,
				quantity: parseFloat(li.quantity) || 1,
				unit_price: parseFloat(li.unit_price) || 0,
				tax_rate: parseFloat(li.tax_rate) || 0,
				discount_percent: parseFloat(li.discount_percent) || 0
			}))
		});

		loading = false;

		if (result.ok) {
			toast({ variant: 'success', title: `Invoice ${result.data.invoice_number} created` });
			goto(`/invoices/${result.data.id}`);
		} else {
			toast({ variant: 'error', title: result.error.message });
		}
	}

	async function loadClients() {
		const result = await api.get<{ data: Client[] }>('/clients?page_size=100');
		if (result.ok) clients = result.data.data;
	}

	async function loadProjects() {
		const params = clientId ? `?client_id=${clientId}&page_size=100` : '?page_size=100';
		const result = await api.get<{ data: Project[] }>(`/projects${params}`);
		if (result.ok) projects = result.data.data;
	}

	onMount(() => {
		loadClients();
		// Set default due date to 30 days from now
		const due = new Date();
		due.setDate(due.getDate() + 30);
		dueDate = due.toISOString().split('T')[0];
	});
</script>

<svelte:head>
	<title>New Invoice — FlowDesk</title>
</svelte:head>

<div class="max-w-4xl">
	<Breadcrumbs items={[{ label: 'Invoices', href: '/invoices' }, { label: 'New Invoice' }]} />

	<h1 class="mt-4 text-2xl font-bold text-[var(--color-neutral-900)]">Create Invoice</h1>

	<form onsubmit={handleCreate} class="mt-6 space-y-6">
		<!-- Client & Project -->
		<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Invoice Details</h2>
			<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Select
					name="client"
					label="Client"
					placeholder="Select client"
					bind:value={clientId}
					required
					options={clients.map((c) => ({ value: c.id, label: c.name }))}
					onchange={() => loadProjects()}
				/>
				<Select
					name="project"
					label="Project (optional)"
					placeholder="Select project"
					bind:value={projectId}
					options={[{ value: '', label: 'None' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
				/>
				<Input name="issue_date" label="Issue Date" type="date" bind:value={issueDate} required />
				<Input name="due_date" label="Due Date" type="date" bind:value={dueDate} required />
				<Select
					name="currency"
					label="Currency"
					bind:value={currency}
					options={[
						{ value: 'USD', label: 'USD — US Dollar' },
						{ value: 'EUR', label: 'EUR — Euro' },
						{ value: 'GBP', label: 'GBP — British Pound' },
						{ value: 'CAD', label: 'CAD — Canadian Dollar' },
						{ value: 'AUD', label: 'AUD — Australian Dollar' }
					]}
				/>
			</div>
		</div>

		<!-- Line Items -->
		<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<div class="flex items-center justify-between">
				<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Line Items</h2>
				<Button variant="ghost" size="sm" icon="ph:plus-bold" onclick={addLineItem}>Add item</Button>
			</div>

			<div class="mt-4 space-y-3">
				{#each lineItems as item, i}
					<div class="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-neutral-100)] bg-[var(--color-neutral-50)] p-3">
						<div class="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-12">
							<div class="sm:col-span-5">
								<Input name="li_desc_{i}" label={i === 0 ? 'Description' : undefined} placeholder="Service description" bind:value={item.description} required />
							</div>
							<div class="sm:col-span-2">
								<Input name="li_qty_{i}" label={i === 0 ? 'Qty' : undefined} type="number" bind:value={item.quantity} required />
							</div>
							<div class="sm:col-span-2">
								<Input name="li_price_{i}" label={i === 0 ? 'Price' : undefined} type="number" placeholder="0.00" bind:value={item.unit_price} required />
							</div>
							<div class="sm:col-span-1">
								<Input name="li_tax_{i}" label={i === 0 ? 'Tax%' : undefined} type="number" bind:value={item.tax_rate} />
							</div>
							<div class="sm:col-span-2 flex items-end">
								<p class="pb-2 text-sm font-medium text-[var(--color-neutral-900)]">
									{formatCurrency((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0), currency)}
								</p>
							</div>
						</div>
						{#if lineItems.length > 1}
							<button
								type="button"
								onclick={() => removeLineItem(i)}
								class="mt-6 text-[var(--color-neutral-400)] hover:text-[var(--color-error)] transition-colors"
							>
								<Icon icon="ph:trash-bold" width={16} />
							</button>
						{/if}
					</div>
				{/each}
			</div>

			<!-- Totals -->
			<div class="mt-6 flex justify-end">
				<div class="w-64 space-y-2">
					<div class="flex justify-between text-sm">
						<span class="text-[var(--color-neutral-500)]">Subtotal</span>
						<span class="text-[var(--color-neutral-900)]">{formatCurrency(subtotal, currency)}</span>
					</div>
					{#if totalDiscount > 0}
						<div class="flex justify-between text-sm">
							<span class="text-[var(--color-neutral-500)]">Discount</span>
							<span class="text-green-600">-{formatCurrency(totalDiscount, currency)}</span>
						</div>
					{/if}
					{#if totalTax > 0}
						<div class="flex justify-between text-sm">
							<span class="text-[var(--color-neutral-500)]">Tax</span>
							<span class="text-[var(--color-neutral-900)]">{formatCurrency(totalTax, currency)}</span>
						</div>
					{/if}
					<div class="flex justify-between border-t border-[var(--color-neutral-200)] pt-2 text-base font-semibold">
						<span class="text-[var(--color-neutral-900)]">Total</span>
						<span class="text-[var(--color-neutral-900)]">{formatCurrency(total, currency)}</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Notes & Terms -->
		<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Notes & Terms</h2>
			<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<label for="notes" class="text-sm font-medium text-[var(--color-neutral-700)]">Notes</label>
					<textarea
						id="notes"
						bind:value={notes}
						placeholder="Thank you for your business!"
						rows={3}
						class="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--color-neutral-300)] px-3 py-2 text-sm focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/30"
					></textarea>
				</div>
				<div>
					<label for="terms" class="text-sm font-medium text-[var(--color-neutral-700)]">Terms</label>
					<textarea
						id="terms"
						bind:value={terms}
						placeholder="Payment due within 30 days"
						rows={3}
						class="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--color-neutral-300)] px-3 py-2 text-sm focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/30"
					></textarea>
				</div>
			</div>
		</div>

		<!-- Actions -->
		<div class="flex justify-end gap-3">
			<Button variant="secondary" onclick={() => goto('/invoices')}>Cancel</Button>
			<Button type="submit" variant="primary" {loading} icon="ph:check-bold">Create Invoice</Button>
		</div>
	</form>
</div>
