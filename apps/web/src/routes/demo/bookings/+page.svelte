<script lang="ts">
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Button from '$lib/components/ui/Button.svelte';
</script>

<svelte:head><title>Bookings — FlowDesk Demo</title></svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Bookings</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Manage your calendar and client bookings</p>
		</div>
		<Button variant="primary" icon="ph:plus-bold">New booking</Button>
	</div>

	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
		<EmptyState
			icon="ph:calendar-bold"
			title="No bookings yet"
			description="Set up your availability and let clients book time with you."
			action={{ label: 'Set up bookings', onclick: () => {} }}
		/>
	</div>
</div>
