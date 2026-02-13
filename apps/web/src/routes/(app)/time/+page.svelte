<script lang="ts">
	import { api } from '$lib/api/client';
	import type { TimeEntry, Project } from '$lib/api/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { getTimer, startTimer, stopTimer, loadRunningTimer, formatElapsed } from '$lib/stores/timer.svelte';
	import { formatDuration, formatDate, formatDateTime } from '$lib/utils/format';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	const timer = getTimer();

	let entries = $state<TimeEntry[]>([]);
	let projects = $state<Project[]>([]);
	let loading = $state(true);
	let page = $state(1);
	let total = $state(0);
	let totalPages = $state(0);
	let projectFilter = $state('');
	const pageSize = 25;

	// Quick start
	let quickProject = $state('');
	let quickDescription = $state('');

	// Manual entry modal
	let showManual = $state(false);
	let manualLoading = $state(false);
	let manualEntry = $state({
		project_id: '',
		description: '',
		started_at: '',
		ended_at: '',
		is_billable: true,
		hourly_rate: '0'
	});

	async function loadEntries() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
		if (projectFilter) params.set('project_id', projectFilter);

		const result = await api.get<{ data: TimeEntry[]; pagination: any }>(`/time-entries?${params}`);
		loading = false;

		if (result.ok) {
			entries = result.data.data;
			total = result.data.pagination.total;
			totalPages = result.data.pagination.total_pages;
		}
	}

	async function loadProjects() {
		const result = await api.get<{ data: Project[] }>('/projects?page_size=100');
		if (result.ok) {
			projects = result.data.data;
		}
	}

	async function handleStart() {
		if (!quickProject) {
			toast({ variant: 'warning', title: 'Select a project first' });
			return;
		}
		const result = await startTimer(quickProject, undefined, quickDescription || undefined);
		if (result?.ok) {
			toast({ variant: 'success', title: 'Timer started' });
			quickDescription = '';
		}
	}

	async function handleStop() {
		const result = await stopTimer();
		if (result?.ok) {
			toast({ variant: 'success', title: 'Timer stopped' });
			loadEntries();
		}
	}

	async function handleManualEntry(e: SubmitEvent) {
		e.preventDefault();
		manualLoading = true;

		const result = await api.post<TimeEntry>('/time-entries', {
			project_id: manualEntry.project_id,
			description: manualEntry.description || null,
			started_at: new Date(manualEntry.started_at).toISOString(),
			ended_at: manualEntry.ended_at ? new Date(manualEntry.ended_at).toISOString() : null,
			is_billable: manualEntry.is_billable,
			hourly_rate: parseFloat(manualEntry.hourly_rate) || 0
		});

		manualLoading = false;

		if (result.ok) {
			showManual = false;
			manualEntry = { project_id: '', description: '', started_at: '', ended_at: '', is_billable: true, hourly_rate: '0' };
			toast({ variant: 'success', title: 'Time entry added' });
			loadEntries();
		} else {
			toast({ variant: 'error', title: result.error.message });
		}
	}

	async function deleteEntry(id: string) {
		const result = await api.delete(`/time-entries/${id}`);
		if (result.ok) {
			toast({ variant: 'success', title: 'Entry deleted' });
			loadEntries();
		}
	}

	function getProjectName(projectId: string): string {
		return projects.find((p) => p.id === projectId)?.name ?? 'Unknown';
	}

	onMount(() => {
		loadRunningTimer();
		loadProjects();
		loadEntries();
	});
</script>

<svelte:head>
	<title>Time Tracking — FlowDesk</title>
</svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Time Tracking</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{total} total entr{total !== 1 ? 'ies' : 'y'}</p>
		</div>
		<Button variant="secondary" icon="ph:plus-bold" onclick={() => { loadProjects(); showManual = true; }}>
			Manual entry
		</Button>
	</div>

	<!-- Timer widget -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5">
		{#if timer.running}
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-4">
					<div class="flex items-center gap-2">
						<span class="relative flex h-3 w-3">
							<span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
							<span class="relative inline-flex h-3 w-3 rounded-full bg-green-500"></span>
						</span>
						<span class="text-3xl font-mono font-bold text-[var(--color-neutral-900)]">
							{formatElapsed(timer.elapsed)}
						</span>
					</div>
					<div>
						<p class="text-sm font-medium text-[var(--color-neutral-700)]">
							{getProjectName(timer.running.project_id)}
						</p>
						{#if timer.running.description}
							<p class="text-xs text-[var(--color-neutral-500)]">{timer.running.description}</p>
						{/if}
					</div>
				</div>
				<Button variant="danger" icon="ph:stop-fill" onclick={handleStop}>
					Stop
				</Button>
			</div>
		{:else}
			<div class="flex items-center gap-3">
				<div class="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-3">
					<Select
						name="quick_project"
						placeholder="Select project"
						bind:value={quickProject}
						options={projects.map((p) => ({ value: p.id, label: p.name }))}
					/>
					<div class="sm:col-span-2">
						<Input
							name="quick_desc"
							placeholder="What are you working on?"
							bind:value={quickDescription}
						/>
					</div>
				</div>
				<Button variant="primary" icon="ph:play-fill" onclick={handleStart}>
					Start
				</Button>
			</div>
		{/if}
	</div>

	<!-- Filter -->
	<div class="mt-4 flex items-center gap-3">
		<div class="w-48">
			<Select
				name="project_filter"
				placeholder="All projects"
				bind:value={projectFilter}
				options={[{ value: '', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
				onchange={() => { page = 1; loadEntries(); }}
			/>
		</div>
	</div>

	<!-- Entries table -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
		{#if loading}
			<div class="p-6"><Skeleton lines={5} /></div>
		{:else if entries.length === 0}
			<EmptyState
				icon="ph:clock-bold"
				title="No time entries yet"
				description="Start a timer or add a manual entry to begin tracking time."
			/>
		{:else}
			<table class="w-full">
				<thead>
					<tr class="border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)]">
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Project</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Description</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Date</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Duration</th>
						<th class="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Billable</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]"></th>
					</tr>
				</thead>
				<tbody class="divide-y divide-[var(--color-neutral-100)]">
					{#each entries as entry}
						<tr class="hover:bg-[var(--color-neutral-50)] transition-colors">
							<td class="px-4 py-3 text-sm font-medium text-[var(--color-neutral-900)]">
								{getProjectName(entry.project_id)}
							</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-600)]">
								{entry.description ?? '—'}
							</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">
								{formatDateTime(entry.started_at)}
							</td>
							<td class="px-4 py-3 text-right text-sm font-mono font-medium text-[var(--color-neutral-900)]">
								{#if entry.duration_seconds}
									{formatDuration(entry.duration_seconds)}
								{:else}
									<Badge variant="success" dot size="sm">Running</Badge>
								{/if}
							</td>
							<td class="px-4 py-3 text-center">
								{#if entry.is_billable}
									<Icon icon="ph:currency-dollar-bold" width={16} class="inline text-green-500" />
								{:else}
									<Icon icon="ph:minus-bold" width={16} class="inline text-[var(--color-neutral-300)]" />
								{/if}
							</td>
							<td class="px-4 py-3 text-right">
								<button
									type="button"
									onclick={() => deleteEntry(entry.id)}
									class="text-[var(--color-neutral-400)] hover:text-[var(--color-error)] transition-colors"
								>
									<Icon icon="ph:trash-bold" width={16} />
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			{#if totalPages > 1}
				<div class="flex items-center justify-between border-t border-[var(--color-neutral-200)] px-4 py-3">
					<p class="text-sm text-[var(--color-neutral-500)]">Page {page} of {totalPages}</p>
					<div class="flex gap-2">
						<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => { page--; loadEntries(); }}>Previous</Button>
						<Button variant="secondary" size="sm" disabled={page >= totalPages} onclick={() => { page++; loadEntries(); }}>Next</Button>
					</div>
				</div>
			{/if}
		{/if}
	</div>
</div>

<!-- Manual Entry Modal -->
<Modal bind:open={showManual} onclose={() => (showManual = false)} title="Add time entry" size="md">
	<form onsubmit={handleManualEntry} class="flex flex-col gap-4">
		<Select
			name="manual_project"
			label="Project"
			placeholder="Select project"
			bind:value={manualEntry.project_id}
			required
			options={projects.map((p) => ({ value: p.id, label: p.name }))}
		/>
		<Input name="manual_desc" label="Description" placeholder="What did you work on?" bind:value={manualEntry.description} />
		<div class="grid grid-cols-2 gap-3">
			<Input name="manual_start" label="Start time" type="datetime-local" bind:value={manualEntry.started_at} required />
			<Input name="manual_end" label="End time" type="datetime-local" bind:value={manualEntry.ended_at} />
		</div>
		<div class="grid grid-cols-2 gap-3">
			<Input name="manual_rate" label="Hourly rate" type="number" bind:value={manualEntry.hourly_rate} />
		</div>
		<div class="flex justify-end gap-3 pt-2">
			<Button variant="secondary" onclick={() => (showManual = false)}>Cancel</Button>
			<Button type="submit" variant="primary" loading={manualLoading}>Add entry</Button>
		</div>
	</form>
</Modal>
