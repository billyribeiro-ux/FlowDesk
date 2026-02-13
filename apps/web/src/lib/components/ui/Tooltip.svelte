<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		content,
		side = 'top',
		delay = 200,
		children
	}: {
		content: string;
		side?: 'top' | 'bottom' | 'left' | 'right';
		delay?: number;
		children: Snippet;
	} = $props();

	let visible = $state(false);
	let timeout: ReturnType<typeof setTimeout>;

	function show() {
		timeout = setTimeout(() => (visible = true), delay);
	}

	function hide() {
		clearTimeout(timeout);
		visible = false;
	}

	const positionClasses: Record<string, string> = {
		top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
		bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
		left: 'right-full top-1/2 -translate-y-1/2 mr-2',
		right: 'left-full top-1/2 -translate-y-1/2 ml-2'
	};
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="relative inline-flex" onmouseenter={show} onmouseleave={hide}>
	{@render children()}

	{#if visible}
		<div
			class="absolute z-[var(--z-tooltip)] whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--color-neutral-900)] px-2.5 py-1.5 text-xs text-white shadow-lg pointer-events-none {positionClasses[side]}"
			role="tooltip"
		>
			{content}
		</div>
	{/if}
</div>
