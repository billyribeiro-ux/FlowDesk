<script lang="ts">
	import { page } from '$app/stores';
	import { api } from '$lib/api/client';
	import type { Project } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';
	import { onMount } from 'svelte';

	let project = $state<Project | null>(null);
	let loading = $state(true);
	let activeTab = $state('overview');
	const projectId = $derived($page.params.id);

	const statusColors: Record<string, 'default' | 'success' | 'warning' | 'info' | 'brand'> = {
		draft: 'default', active: 'brand', review: 'warning', complete: 'success', archived: 'default', paused: 'info'
	};

	async function loadProject() {
		loading = true;
		const result = await api.get<Project>(`/projects/${projectId}`);
		loading = false;
		if (result.ok) project = result.data;
	}

	onMount(() => loadProject());
</script>

<svelte:head><title>{project?.name ?? 'Project'} — FlowDesk Demo</title></svelte:head>

<div>
	<Breadcrumbs items={[{ label: 'Projects', href: '/demo/projects' }, { label: project?.name ?? 'Loading...' }]} />

	{#if loading}
		<div class="mt-6"><Skeleton variant="rectangular" height="120px" /></div>
	{:else if project}
		<div class="mt-4 flex items-start justify-between">
			<div>
				<div class="flex items-center gap-3">
					<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">{project.name}</h1>
					<Badge variant={statusColors[project.status] ?? 'default'}>{project.status}</Badge>
				</div>
				{#if project.description}
					<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{project.description}</p>
				{/if}
			</div>
			<Button variant="secondary" icon="ph:pencil-bold" size="sm">Edit</Button>
		</div>

		<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Type</p>
				<p class="mt-1 text-lg font-semibold capitalize text-[var(--color-neutral-900)]">{project.project_type}</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Budget</p>
				<p class="mt-1 text-lg font-semibold text-[var(--color-neutral-900)]">{project.budget_amount ? formatCurrency(project.budget_amount) : '—'}</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Start Date</p>
				<p class="mt-1 text-lg font-semibold text-[var(--color-neutral-900)]">{project.start_date ? formatDate(project.start_date) : '—'}</p>
			</div>
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4">
				<p class="text-sm text-[var(--color-neutral-500)]">Due Date</p>
				<p class="mt-1 text-lg font-semibold text-[var(--color-neutral-900)]">{project.due_date ? formatDate(project.due_date) : '—'}</p>
			</div>
		</div>

		<div class="mt-6">
			<Tabs
				tabs={[
					{ id: 'overview', label: 'Overview', icon: 'ph:info-bold' },
					{ id: 'tasks', label: 'Tasks', icon: 'ph:kanban-bold' },
					{ id: 'time', label: 'Time', icon: 'ph:clock-bold' },
					{ id: 'files', label: 'Files', icon: 'ph:paperclip-bold' }
				]}
				bind:activeTab
				onchange={(id) => (activeTab = id)}
			/>
			<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
				{#if activeTab === 'overview'}
					<dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div><dt class="text-sm text-[var(--color-neutral-500)]">Status</dt><dd class="mt-0.5"><Badge variant={statusColors[project.status] ?? 'default'}>{project.status}</Badge></dd></div>
						<div><dt class="text-sm text-[var(--color-neutral-500)]">Type</dt><dd class="mt-0.5 text-sm capitalize text-[var(--color-neutral-900)]">{project.project_type}</dd></div>
						{#if project.budget_hours}
							<div><dt class="text-sm text-[var(--color-neutral-500)]">Budget Hours</dt><dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{project.budget_hours}h</dd></div>
						{/if}
						<div><dt class="text-sm text-[var(--color-neutral-500)]">Created</dt><dd class="mt-0.5 text-sm text-[var(--color-neutral-900)]">{formatDate(project.created_at)}</dd></div>
					</dl>
				{:else}
					<p class="text-sm text-[var(--color-neutral-400)]">Content available in the full app.</p>
				{/if}
			</div>
		</div>
	{/if}
</div>
