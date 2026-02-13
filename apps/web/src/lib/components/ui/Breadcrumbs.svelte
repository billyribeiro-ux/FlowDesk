<script lang="ts">
	import Icon from '@iconify/svelte';

	let {
		items
	}: {
		items: Array<{ label: string; href?: string }>;
	} = $props();
</script>

<nav aria-label="Breadcrumb">
	<ol class="flex items-center gap-1.5 text-sm">
		{#each items as item, i}
			{#if i > 0}
				<li class="text-[var(--color-neutral-300)]">
					<Icon icon="ph:caret-right-bold" width={12} />
				</li>
			{/if}
			<li>
				{#if item.href && i < items.length - 1}
					<a
						href={item.href}
						class="text-[var(--color-neutral-500)] hover:text-[var(--color-neutral-700)] transition-colors"
					>
						{item.label}
					</a>
				{:else}
					<span class="font-medium text-[var(--color-neutral-900)]">{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
