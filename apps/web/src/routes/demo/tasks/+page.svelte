<script lang="ts">
	import { getDemo } from '$lib/demo/store.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Icon from '@iconify/svelte';
	import { formatDate } from '$lib/utils/format';

	const demo = getDemo();

	const columns = [
		{ id: 'todo', label: 'To Do', color: 'var(--color-neutral-500)' },
		{ id: 'in_progress', label: 'In Progress', color: 'var(--color-primary-600)' },
		{ id: 'review', label: 'Review', color: '#eab308' },
		{ id: 'done', label: 'Done', color: '#22c55e' }
	];

	const priorityColors: Record<string, 'default' | 'warning' | 'error'> = {
		none: 'default', low: 'default', medium: 'warning', high: 'error', urgent: 'error'
	};

	function tasksByStatus(status: string) {
		return demo.tasks.filter(t => t.status === status).sort((a, b) => a.position - b.position);
	}

	function getProjectName(projectId: string): string {
		return demo.projects.find(p => p.id === projectId)?.name ?? 'Unknown';
	}

	// Simple drag state
	let draggedTaskId = $state<string | null>(null);

	function handleDragStart(taskId: string) {
		draggedTaskId = taskId;
	}

	function handleDrop(newStatus: string) {
		if (!draggedTaskId) return;
		const task = demo.tasks.find(t => t.id === draggedTaskId);
		if (task) {
			task.status = newStatus as any;
			task.updated_at = new Date().toISOString();
		}
		draggedTaskId = null;
	}
</script>

<svelte:head><title>Tasks — FlowDesk Demo</title></svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Tasks</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{demo.tasks.length} total task{demo.tasks.length !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold">Add task</Button>
	</div>

	<!-- Kanban board -->
	<div class="mt-4 flex gap-4 overflow-x-auto pb-4">
		{#each columns as col}
			<div
				class="flex-shrink-0 w-72 rounded-[var(--radius-lg)] bg-[var(--color-neutral-100)] p-3"
				ondragover={(e) => e.preventDefault()}
				ondrop={() => handleDrop(col.id)}
			>
				<div class="flex items-center justify-between mb-3">
					<div class="flex items-center gap-2">
						<div class="h-2 w-2 rounded-full" style="background-color: {col.color}"></div>
						<h3 class="text-sm font-semibold text-[var(--color-neutral-700)]">{col.label}</h3>
					</div>
					<span class="text-xs text-[var(--color-neutral-400)]">{tasksByStatus(col.id).length}</span>
				</div>

				<div class="space-y-2">
					{#each tasksByStatus(col.id) as task}
						<div
							draggable="true"
							ondragstart={() => handleDragStart(task.id)}
							class="rounded-[var(--radius-md)] border border-[var(--color-neutral-200)] bg-white p-3 cursor-grab active:cursor-grabbing hover:border-[var(--color-primary-300)] transition-colors"
						>
							<p class="text-sm font-medium text-[var(--color-neutral-900)]">{task.title}</p>
							{#if task.description}
								<p class="mt-1 text-xs text-[var(--color-neutral-500)] line-clamp-2">{task.description}</p>
							{/if}
							<div class="mt-2 flex items-center justify-between">
								<span class="text-[10px] text-[var(--color-neutral-400)]">{getProjectName(task.project_id)}</span>
								<div class="flex items-center gap-1">
									{#if task.priority !== 'none'}
										<Badge variant={priorityColors[task.priority] ?? 'default'} size="sm">{task.priority}</Badge>
									{/if}
									{#if task.is_milestone}
										<Icon icon="ph:flag-bold" width={12} class="text-[var(--color-primary-500)]" />
									{/if}
								</div>
							</div>
							{#if task.due_date}
								<p class="mt-1 text-[10px] text-[var(--color-neutral-400)]">Due {formatDate(task.due_date)}</p>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
