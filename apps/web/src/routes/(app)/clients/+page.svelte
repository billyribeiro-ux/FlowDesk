<script lang="ts">
	import { api } from '$lib/api/client';
	import type { Client } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let clients = $state<Client[]>([]);
	let loading = $state(true);
	let search = $state('');
	let page = $state(1);
	let total = $state(0);
	let totalPages = $state(0);
	const pageSize = 20;

	// Create modal
	let showCreate = $state(false);
	let createLoading = $state(false);
	let newClient = $state({ name: '', email: '', company_name: '', phone: '' });
	let createError = $state('');

	async function loadClients() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
		if (search) params.set('search', search);

		const result = await api.get<{ data: Client[]; pagination: any }>(`/clients?${params}`);
		loading = false;

		if (result.ok) {
			clients = result.data.data;
			total = result.data.pagination.total;
			totalPages = result.data.pagination.total_pages;
		}
	}

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();
		createLoading = true;
		createError = '';

		const body: any = { name: newClient.name, email: newClient.email };
		if (newClient.company_name) body.company_name = newClient.company_name;
		if (newClient.phone) body.phone = newClient.phone;

		const result = await api.post<Client>('/clients', body);
		createLoading = false;

		if (result.ok) {
			showCreate = false;
			newClient = { name: '', email: '', company_name: '', phone: '' };
			toast({ variant: 'success', title: 'Client created' });
			loadClients();
		} else {
			createError = result.error.message;
		}
	}

	let searchTimeout: ReturnType<typeof setTimeout>;
	function handleSearch() {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			page = 1;
			loadClients();
		}, 300);
	}

	onMount(() => {
		loadClients();
	});
</script>

<svelte:head>
	<title>Clients — FlowDesk</title>
</svelte:head>

<div>
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Clients</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{total} total client{total !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold" onclick={() => (showCreate = true)}>
			Add client
		</Button>
	</div>

	<!-- Search -->
	<div class="mt-4 max-w-sm">
		<Input
			name="search"
			placeholder="Search clients..."
			bind:value={search}
			icon="ph:magnifying-glass-bold"
			oninput={handleSearch}
		/>
	</div>

	<!-- Table -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
		{#if loading}
			<div class="p-6">
				<Skeleton lines={5} />
			</div>
		{:else if clients.length === 0}
			<EmptyState
				icon="ph:users-bold"
				title="No clients yet"
				description="Add your first client to get started."
				action={{ label: 'Add client', onclick: () => (showCreate = true) }}
			/>
		{:else}
			<table class="w-full">
				<thead>
					<tr class="border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)]">
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Client</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Email</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Company</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Revenue</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Added</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-[var(--color-neutral-100)]">
					{#each clients as client}
						<tr class="hover:bg-[var(--color-neutral-50)] transition-colors cursor-pointer" onclick={() => window.location.href = `/clients/${client.id}`}>
							<td class="px-4 py-3">
								<div class="flex items-center gap-3">
									<Avatar name={client.name} alt={client.name} src={client.avatar_url} size="sm" />
									<div>
										<p class="text-sm font-medium text-[var(--color-neutral-900)]">{client.name}</p>
										{#if client.tags.length > 0}
											<div class="mt-0.5 flex gap-1">
												{#each client.tags.slice(0, 2) as tag}
													<Badge variant="default" size="sm">{tag}</Badge>
												{/each}
											</div>
										{/if}
									</div>
								</div>
							</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-600)]">{client.email}</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-600)]">{client.company_name ?? '—'}</td>
							<td class="px-4 py-3 text-right text-sm font-medium text-[var(--color-neutral-900)]">{formatCurrency(client.total_revenue)}</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">{formatDate(client.created_at)}</td>
						</tr>
					{/each}
				</tbody>
			</table>

			<!-- Pagination -->
			{#if totalPages > 1}
				<div class="flex items-center justify-between border-t border-[var(--color-neutral-200)] px-4 py-3">
					<p class="text-sm text-[var(--color-neutral-500)]">
						Page {page} of {totalPages}
					</p>
					<div class="flex gap-2">
						<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => { page--; loadClients(); }}>
							Previous
						</Button>
						<Button variant="secondary" size="sm" disabled={page >= totalPages} onclick={() => { page++; loadClients(); }}>
							Next
						</Button>
					</div>
				</div>
			{/if}
		{/if}
	</div>
</div>

<!-- Create Client Modal -->
<Modal bind:open={showCreate} onclose={() => (showCreate = false)} title="Add new client" size="md">
	{#if createError}
		<div class="mb-4 rounded-[var(--radius-md)] bg-red-50 px-4 py-3 text-sm text-red-700">
			{createError}
		</div>
	{/if}

	<form onsubmit={handleCreate} class="flex flex-col gap-4">
		<Input name="client_name" label="Name" placeholder="John Doe" bind:value={newClient.name} required icon="ph:user-bold" />
		<Input name="client_email" label="Email" type="email" placeholder="john@example.com" bind:value={newClient.email} required icon="ph:envelope-bold" />
		<Input name="client_company" label="Company" placeholder="Acme Inc." bind:value={newClient.company_name} icon="ph:buildings-bold" />
		<Input name="client_phone" label="Phone" type="tel" placeholder="+1 (555) 123-4567" bind:value={newClient.phone} icon="ph:phone-bold" />

		<div class="flex justify-end gap-3 pt-2">
			<Button variant="secondary" onclick={() => (showCreate = false)}>Cancel</Button>
			<Button type="submit" variant="primary" loading={createLoading}>Create client</Button>
		</div>
	</form>
</Modal>
