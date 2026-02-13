<script lang="ts">
	import { page } from '$app/stores';
	import { api } from '$lib/api/client';
	import type { Client } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let client = $state<Client | null>(null);
	let loading = $state(true);
	let activeTab = $state('overview');
	const clientId = $derived($page.params.id);

	async function loadClient() {
		loading = true;
		const result = await api.get<Client>(`/clients/${clientId}`);
		loading = false;
		if (result.ok) client = result.data;
	}

	onMount(() => loadClient());
</script>

<svelte:head><title>{client?.name ?? 'Client'} — FlowDesk Demo</title></svelte:head>

<div>
	<Breadcrumbs items={[{ label: 'Clients', href: '/demo/clients' }, { label: client?.name ?? 'Loading...' }]} />

	{#if loading}
		<div class="mt-6"><Skeleton variant="rectangular" height="200px" /></div>
	{:else if client}
		<div class="mt-4 flex items-start justify-between">
			<div class="flex items-center gap-4">
				<Avatar name={client.name} size="lg" />
				<div>
					<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">{client.name}</h1>
					<p class="text-sm text-[var(--color-neutral-500)]">{client.email}</p>
					{#if client.company_name}
						<p class="text-sm text-[var(--color-neutral-500)]">{client.company_name}</p>
					{/if}
				</div>
			</div>
			<Button variant="secondary" icon="ph:pencil-bold" size="sm">Edit</Button>
		</div>

		<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Total Revenue</p>
				<p class="mt-1 text-lg font-semibold text-[var(--color-neutral-900)]">{formatCurrency(client.total_revenue)}</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Portal Access</p>
				<p class="mt-1"><Badge variant={client.portal_access ? 'success' : 'default'}>{client.portal_access ? 'Enabled' : 'Disabled'}</Badge></p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Client Since</p>
				<p class="mt-1 text-lg font-semibold text-[var(--color-neutral-900)]">{formatDate(client.created_at)}</p>
			</div>
		</div>

		<div class="mt-6">
			<Tabs
				tabs={[
					{ id: 'overview', label: 'Overview', icon: 'ph:info-bold' },
					{ id: 'projects', label: 'Projects', icon: 'ph:folder-bold' },
					{ id: 'invoices', label: 'Invoices', icon: 'ph:invoice-bold' }
				]}
				bind:activeTab
				onchange={(id) => (activeTab = id)}
			/>
			<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
				{#if activeTab === 'overview'}
					<dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div><dt class="text-sm text-[var(--color-neutral-500)]">Email</dt><dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{client.email}</dd></div>
						<div><dt class="text-sm text-[var(--color-neutral-500)]">Phone</dt><dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{client.phone ?? '—'}</dd></div>
						{#if client.tags.length > 0}
							<div><dt class="text-sm text-[var(--color-neutral-500)]">Tags</dt><dd class="mt-1 flex gap-1">{#each client.tags as tag}<Badge variant="default" size="sm">{tag}</Badge>{/each}</dd></div>
						{/if}
					</dl>
				{:else}
					<p class="text-sm text-[var(--color-neutral-400)]">Content coming soon.</p>
				{/if}
			</div>
		</div>
	{/if}
</div>
