<script lang="ts">
	import { api } from '$lib/api/client';
	import type { Project, Client } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let projects = $state<Project[]>([]);
	let clients = $state<Client[]>([]);
	let loading = $state(true);
	let search = $state('');
	let statusFilter = $state('');
	let page = $state(1);
	let total = $state(0);
	let totalPages = $state(0);

	let showCreate = $state(false);
	let createLoading = $state(false);
	let newProject = $state({ name: '', client_id: '', description: '', project_type: 'fixed', budget_amount: '' });

	const statusColors: Record<string, 'default' | 'success' | 'warning' | 'info' | 'brand'> = {
		draft: 'default', active: 'brand', review: 'warning', complete: 'success', archived: 'default', paused: 'info'
	};

	async function loadProjects() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), page_size: '25' });
		if (search) params.set('search', search);
		if (statusFilter) params.set('status', statusFilter);
		const result = await api.get<{ data: Project[]; pagination: any }>(`/projects?${params}`);
		loading = false;
		if (result.ok) {
			projects = result.data.data;
			total = result.data.pagination.total;
			totalPages = result.data.pagination.total_pages;
		}
	}

	async function loadClients() {
		const result = await api.get<{ data: Client[] }>('/clients?page_size=100');
		if (result.ok) clients = result.data.data;
	}

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();
		createLoading = true;
		const result = await api.post<Project>('/projects', {
			...newProject,
			budget_amount: newProject.budget_amount ? parseFloat(newProject.budget_amount) : null
		});
		createLoading = false;
		if (result.ok) {
			showCreate = false;
			newProject = { name: '', client_id: '', description: '', project_type: 'fixed', budget_amount: '' };
			toast({ variant: 'success', title: 'Project created' });
			loadProjects();
		}
	}

	onMount(() => { loadProjects(); loadClients(); });
</script>

<svelte:head><title>Projects — FlowDesk Demo</title></svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Projects</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{total} total project{total !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold" onclick={() => (showCreate = true)}>New project</Button>
	</div>

	<div class="mt-4 flex items-center gap-3">
		<div class="flex-1"><Input name="search" placeholder="Search projects..." icon="ph:magnifying-glass-bold" bind:value={search} oninput={() => { page = 1; loadProjects(); }} /></div>
		<div class="w-40">
			<Select name="status" placeholder="All statuses" bind:value={statusFilter} options={[{ value: '', label: 'All' }, { value: 'draft', label: 'Draft' }, { value: 'active', label: 'Active' }, { value: 'review', label: 'Review' }, { value: 'complete', label: 'Complete' }]} onchange={() => { page = 1; loadProjects(); }} />
		</div>
	</div>

	<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#if loading}
			{#each Array(4) as _}<Skeleton variant="rectangular" height="160px" />{/each}
		{:else if projects.length === 0}
			<div class="col-span-full"><EmptyState icon="ph:folder-bold" title="No projects yet" description="Create your first project." action={{ label: 'New project', onclick: () => (showCreate = true) }} /></div>
		{:else}
			{#each projects as project}
				<button type="button" onclick={() => goto(`/demo/projects/${project.id}`)} class="text-left rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5 hover:border-[var(--color-primary-300)] transition-colors">
					<div class="flex items-center justify-between">
						<Badge variant={statusColors[project.status] ?? 'default'}>{project.status}</Badge>
						<span class="text-xs text-[var(--color-neutral-400)] capitalize">{project.project_type}</span>
					</div>
					<h3 class="mt-3 text-sm font-semibold text-[var(--color-neutral-900)]">{project.name}</h3>
					{#if project.description}
						<p class="mt-1 text-xs text-[var(--color-neutral-500)] line-clamp-2">{project.description}</p>
					{/if}
					<div class="mt-3 flex items-center justify-between text-xs text-[var(--color-neutral-500)]">
						<span>{project.budget_amount ? formatCurrency(project.budget_amount) : '—'}</span>
						<span>{project.due_date ? formatDate(project.due_date) : 'No due date'}</span>
					</div>
				</button>
			{/each}
		{/if}
	</div>

	{#if totalPages > 1}
		<div class="mt-4 flex items-center justify-between">
			<p class="text-sm text-[var(--color-neutral-500)]">Page {page} of {totalPages}</p>
			<div class="flex gap-2">
				<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => { page--; loadProjects(); }}>Previous</Button>
				<Button variant="secondary" size="sm" disabled={page >= totalPages} onclick={() => { page++; loadProjects(); }}>Next</Button>
			</div>
		</div>
	{/if}
</div>

<Modal bind:open={showCreate} onclose={() => (showCreate = false)} title="New project" size="md">
	<form onsubmit={handleCreate} class="flex flex-col gap-4">
		<Input name="name" label="Project name" bind:value={newProject.name} required />
		<Select name="client" label="Client" placeholder="Select client" bind:value={newProject.client_id} required options={clients.map(c => ({ value: c.id, label: c.name }))} />
		<Input name="desc" label="Description" bind:value={newProject.description} />
		<div class="grid grid-cols-2 gap-3">
			<Select name="type" label="Type" bind:value={newProject.project_type} options={[{ value: 'fixed', label: 'Fixed' }, { value: 'hourly', label: 'Hourly' }, { value: 'retainer', label: 'Retainer' }]} />
			<Input name="budget" label="Budget" type="number" placeholder="0.00" bind:value={newProject.budget_amount} />
		</div>
		<div class="flex justify-end gap-3 pt-2">
			<Button variant="secondary" onclick={() => (showCreate = false)}>Cancel</Button>
			<Button type="submit" variant="primary" loading={createLoading}>Create</Button>
		</div>
	</form>
</Modal>
