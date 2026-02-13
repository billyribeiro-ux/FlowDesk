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

	let projects = $state<Project[]>([]);
	let clients = $state<Client[]>([]);
	let loading = $state(true);
	let search = $state('');
	let statusFilter = $state('');
	let page = $state(1);
	let total = $state(0);
	let totalPages = $state(0);
	let viewMode = $state<'grid' | 'list'>('grid');
	const pageSize = 20;

	// Create modal
	let showCreate = $state(false);
	let createLoading = $state(false);
	let newProject = $state({ name: '', client_id: '', description: '', project_type: 'fixed' });
	let createError = $state('');

	const statusColors: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand'> = {
		draft: 'default',
		active: 'brand',
		review: 'warning',
		complete: 'success',
		archived: 'default',
		paused: 'info'
	};

	async function loadProjects() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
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
		if (result.ok) {
			clients = result.data.data;
		}
	}

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();
		createLoading = true;
		createError = '';

		const result = await api.post<Project>('/projects', {
			name: newProject.name,
			client_id: newProject.client_id,
			description: newProject.description || undefined,
			project_type: newProject.project_type
		});
		createLoading = false;

		if (result.ok) {
			showCreate = false;
			newProject = { name: '', client_id: '', description: '', project_type: 'fixed' };
			toast({ variant: 'success', title: 'Project created' });
			loadProjects();
		} else {
			createError = result.error.message;
		}
	}

	function openCreate() {
		loadClients();
		showCreate = true;
	}

	let searchTimeout: ReturnType<typeof setTimeout>;
	function handleSearch() {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			page = 1;
			loadProjects();
		}, 300);
	}

	onMount(() => {
		loadProjects();
	});
</script>

<svelte:head>
	<title>Projects — FlowDesk</title>
</svelte:head>

<div>
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Projects</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{total} total project{total !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold" onclick={openCreate}>
			New project
		</Button>
	</div>

	<!-- Filters -->
	<div class="mt-4 flex flex-wrap items-center gap-3">
		<div class="w-64">
			<Input
				name="search"
				placeholder="Search projects..."
				bind:value={search}
				icon="ph:magnifying-glass-bold"
				oninput={handleSearch}
			/>
		</div>
		<div class="w-40">
			<Select
				name="status"
				placeholder="All statuses"
				bind:value={statusFilter}
				options={[
					{ value: '', label: 'All statuses' },
					{ value: 'draft', label: 'Draft' },
					{ value: 'active', label: 'Active' },
					{ value: 'review', label: 'Review' },
					{ value: 'complete', label: 'Complete' },
					{ value: 'archived', label: 'Archived' },
					{ value: 'paused', label: 'Paused' }
				]}
				onchange={() => { page = 1; loadProjects(); }}
			/>
		</div>
		<div class="ml-auto flex gap-1">
			<button
				type="button"
				onclick={() => (viewMode = 'grid')}
				class="rounded-[var(--radius-md)] p-2 transition-colors {viewMode === 'grid' ? 'bg-[var(--color-neutral-100)] text-[var(--color-neutral-900)]' : 'text-[var(--color-neutral-400)] hover:text-[var(--color-neutral-600)]'}"
			>
				<Icon icon="ph:squares-four-bold" width={18} />
			</button>
			<button
				type="button"
				onclick={() => (viewMode = 'list')}
				class="rounded-[var(--radius-md)] p-2 transition-colors {viewMode === 'list' ? 'bg-[var(--color-neutral-100)] text-[var(--color-neutral-900)]' : 'text-[var(--color-neutral-400)] hover:text-[var(--color-neutral-600)]'}"
			>
				<Icon icon="ph:list-bold" width={18} />
			</button>
		</div>
	</div>

	<!-- Content -->
	<div class="mt-4">
		{#if loading}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each Array(6) as _}
					<Skeleton variant="rectangular" height="160px" />
				{/each}
			</div>
		{:else if projects.length === 0}
			<EmptyState
				icon="ph:folder-bold"
				title="No projects yet"
				description="Create your first project to start tracking work."
				action={{ label: 'New project', onclick: openCreate }}
			/>
		{:else if viewMode === 'grid'}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each projects as project}
					<a
						href="/projects/{project.id}"
						class="block rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5 transition-shadow hover:shadow-[var(--shadow-md)]"
					>
						<div class="flex items-start justify-between">
							<h3 class="text-sm font-semibold text-[var(--color-neutral-900)]">{project.name}</h3>
							<Badge variant={statusColors[project.status] ?? 'default'} size="sm">
								{project.status}
							</Badge>
						</div>
						{#if project.description}
							<p class="mt-2 line-clamp-2 text-xs text-[var(--color-neutral-500)]">{project.description}</p>
						{/if}
						<div class="mt-4 flex items-center justify-between text-xs text-[var(--color-neutral-400)]">
							<span class="capitalize">{project.project_type}</span>
							{#if project.budget_amount}
								<span class="font-medium text-[var(--color-neutral-600)]">{formatCurrency(project.budget_amount)}</span>
							{/if}
						</div>
						{#if project.due_date}
							<div class="mt-2 flex items-center gap-1 text-xs text-[var(--color-neutral-400)]">
								<Icon icon="ph:calendar-bold" width={12} />
								Due {formatDate(project.due_date)}
							</div>
						{/if}
					</a>
				{/each}
			</div>
		{:else}
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
				<table class="w-full">
					<thead>
						<tr class="border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)]">
							<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Project</th>
							<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Status</th>
							<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Type</th>
							<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Budget</th>
							<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Due</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-[var(--color-neutral-100)]">
						{#each projects as project}
							<tr class="hover:bg-[var(--color-neutral-50)] transition-colors cursor-pointer" onclick={() => window.location.href = `/projects/${project.id}`}>
								<td class="px-4 py-3">
									<p class="text-sm font-medium text-[var(--color-neutral-900)]">{project.name}</p>
									{#if project.description}
										<p class="mt-0.5 line-clamp-1 text-xs text-[var(--color-neutral-500)]">{project.description}</p>
									{/if}
								</td>
								<td class="px-4 py-3">
									<Badge variant={statusColors[project.status] ?? 'default'} size="sm">{project.status}</Badge>
								</td>
								<td class="px-4 py-3 text-sm capitalize text-[var(--color-neutral-600)]">{project.project_type}</td>
								<td class="px-4 py-3 text-right text-sm font-medium text-[var(--color-neutral-900)]">
									{project.budget_amount ? formatCurrency(project.budget_amount) : '—'}
								</td>
								<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">
									{project.due_date ? formatDate(project.due_date) : '—'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}

		<!-- Pagination -->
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
</div>

<!-- Create Project Modal -->
<Modal bind:open={showCreate} onclose={() => (showCreate = false)} title="New project" size="md">
	{#if createError}
		<div class="mb-4 rounded-[var(--radius-md)] bg-red-50 px-4 py-3 text-sm text-red-700">{createError}</div>
	{/if}

	<form onsubmit={handleCreate} class="flex flex-col gap-4">
		<Input name="project_name" label="Project name" placeholder="Website Redesign" bind:value={newProject.name} required icon="ph:folder-bold" />

		<Select
			name="project_client"
			label="Client"
			placeholder="Select a client"
			bind:value={newProject.client_id}
			required
			options={clients.map((c) => ({ value: c.id, label: c.name }))}
		/>

		<Select
			name="project_type"
			label="Project type"
			bind:value={newProject.project_type}
			options={[
				{ value: 'fixed', label: 'Fixed Price' },
				{ value: 'hourly', label: 'Hourly' },
				{ value: 'retainer', label: 'Retainer' }
			]}
		/>

		<Input name="project_description" label="Description" placeholder="Brief project description..." bind:value={newProject.description} />

		<div class="flex justify-end gap-3 pt-2">
			<Button variant="secondary" onclick={() => (showCreate = false)}>Cancel</Button>
			<Button type="submit" variant="primary" loading={createLoading}>Create project</Button>
		</div>
	</form>
</Modal>
