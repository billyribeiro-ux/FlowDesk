<script lang="ts">
	import Icon from '@iconify/svelte';
	import Button from './Button.svelte';

	let {
		icon,
		title,
		description,
		action
	}: {
		icon?: string;
		title: string;
		description: string;
		action?: { label: string; onclick: () => void };
	} = $props();
</script>

<div class="flex flex-col items-center justify-center py-12 text-center">
	{#if icon}
		<div class="mb-4 rounded-full bg-[var(--color-neutral-100)] p-4">
			<Icon {icon} width={32} class="text-[var(--color-neutral-400)]" />
		</div>
	{/if}
	<h3 class="text-base font-semibold text-[var(--color-neutral-900)]">{title}</h3>
	<p class="mt-1 max-w-sm text-sm text-[var(--color-neutral-500)]">{description}</p>
	{#if action}
		<div class="mt-4">
			<Button variant="primary" size="sm" onclick={action.onclick}>
				{action.label}
			</Button>
		</div>
	{/if}
</div>
