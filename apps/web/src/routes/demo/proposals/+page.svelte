<script lang="ts">
	import { getDemo } from '$lib/demo/store.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { formatCurrency, formatDate } from '$lib/utils/format';

	const demo = getDemo();

	const statusColors: Record<string, 'default' | 'success' | 'warning' | 'info' | 'brand'> = {
		draft: 'default', sent: 'brand', viewed: 'info', accepted: 'success', declined: 'error', expired: 'default'
	};
</script>

<svelte:head><title>Proposals — FlowDesk Demo</title></svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Proposals</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{demo.proposals.length} total proposal{demo.proposals.length !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold">New proposal</Button>
	</div>

	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
		{#if demo.proposals.length === 0}
			<EmptyState icon="ph:file-text-bold" title="No proposals yet" description="Create your first proposal." />
		{:else}
			<table class="w-full">
				<thead>
					<tr class="border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)]">
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Proposal</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Client</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Status</th>
						<th class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Value</th>
						<th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--color-neutral-500)]">Valid Until</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-[var(--color-neutral-100)]">
					{#each demo.proposals as proposal}
						<tr class="hover:bg-[var(--color-neutral-50)] transition-colors">
							<td class="px-4 py-3 text-sm font-medium text-[var(--color-neutral-900)]">{proposal.title}</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-600)]">{proposal.client_name}</td>
							<td class="px-4 py-3"><Badge variant={statusColors[proposal.status] ?? 'default'} dot>{proposal.status}</Badge></td>
							<td class="px-4 py-3 text-right text-sm font-medium text-[var(--color-neutral-900)]">{formatCurrency(proposal.total)}</td>
							<td class="px-4 py-3 text-sm text-[var(--color-neutral-500)]">{formatDate(proposal.valid_until)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</div>
</div>
