<script lang="ts">
	import { page } from '$app/stores';
	import { api } from '$lib/api/client';
	import type { Client } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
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
		if (result.ok) {
			client = result.data;
		}
	}

	onMount(() => {
		loadClient();
	});
</script>

<svelte:head>
	<title>{client?.name ?? 'Client'} — FlowDesk</title>
</svelte:head>

<div>
	<Breadcrumbs items={[{ label: 'Clients', href: '/clients' }, { label: client?.name ?? 'Loading...' }]} />

	{#if loading}
		<div class="mt-6">
			<Skeleton variant="rectangular" height="120px" />
		</div>
	{:else if client}
		<!-- Header -->
		<div class="mt-4 flex items-start justify-between">
			<div class="flex items-center gap-4">
				<Avatar name={client.name} alt={client.name} src={client.avatar_url} size="xl" />
				<div>
					<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">{client.name}</h1>
					<p class="text-sm text-[var(--color-neutral-500)]">{client.email}</p>
					{#if client.company_name}
						<p class="text-sm text-[var(--color-neutral-500)]">{client.company_name}</p>
					{/if}
					{#if client.tags.length > 0}
						<div class="mt-2 flex gap-1">
							{#each client.tags as tag}
								<Badge variant="default" size="sm">{tag}</Badge>
							{/each}
						</div>
					{/if}
				</div>
			</div>
			<div class="flex gap-2">
				<Button variant="secondary" icon="ph:pencil-bold" size="sm">Edit</Button>
				<Button variant="secondary" icon="ph:envelope-bold" size="sm">Send portal invite</Button>
			</div>
		</div>

		<!-- Stats -->
		<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Total Revenue</p>
				<p class="mt-1 text-xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(client.total_revenue)}</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Portal Access</p>
				<p class="mt-1">
					<Badge variant={client.portal_access ? 'success' : 'default'} dot>
						{client.portal_access ? 'Enabled' : 'Disabled'}
					</Badge>
				</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Client Since</p>
				<p class="mt-1 text-xl font-bold text-[var(--color-neutral-900)]">{formatDate(client.created_at)}</p>
			</div>
		</div>

		<!-- Tabs -->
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

			<div class="mt-4">
				{#if activeTab === 'overview'}
					<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
						<h3 class="text-base font-semibold text-[var(--color-neutral-900)]">Contact Information</h3>
						<dl class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<dt class="text-sm text-[var(--color-neutral-500)]">Email</dt>
								<dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{client.email}</dd>
							</div>
							{#if client.phone}
								<div>
									<dt class="text-sm text-[var(--color-neutral-500)]">Phone</dt>
									<dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{client.phone}</dd>
								</div>
							{/if}
							{#if client.company_name}
								<div>
									<dt class="text-sm text-[var(--color-neutral-500)]">Company</dt>
									<dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{client.company_name}</dd>
								</div>
							{/if}
						</dl>
					</div>
				{:else if activeTab === 'projects'}
					<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
						<p class="text-sm text-[var(--color-neutral-400)]">No projects yet for this client.</p>
					</div>
				{:else if activeTab === 'invoices'}
					<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
						<p class="text-sm text-[var(--color-neutral-400)]">No invoices yet for this client.</p>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>
