<script lang="ts">
	let {
		variant = 'text',
		width,
		height,
		lines = 1
	}: {
		variant?: 'text' | 'circular' | 'rectangular';
		width?: string;
		height?: string;
		lines?: number;
	} = $props();

	const baseClass = 'animate-pulse bg-[var(--color-neutral-200)]';
</script>

{#if variant === 'circular'}
	<div
		class="{baseClass} rounded-full"
		style="width: {width ?? '40px'}; height: {height ?? width ?? '40px'}"
	></div>
{:else if variant === 'rectangular'}
	<div
		class="{baseClass} rounded-[var(--radius-md)]"
		style="width: {width ?? '100%'}; height: {height ?? '100px'}"
	></div>
{:else}
	<div class="flex flex-col gap-2" style="width: {width ?? '100%'}">
		{#each Array(lines) as _, i}
			<div
				class="{baseClass} rounded"
				style="height: {height ?? '16px'}; width: {i === lines - 1 && lines > 1 ? '75%' : '100%'}"
			></div>
		{/each}
	</div>
{/if}
