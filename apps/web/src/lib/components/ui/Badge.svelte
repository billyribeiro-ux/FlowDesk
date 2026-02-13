<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@iconify/svelte';

	let {
		variant = 'default',
		size = 'md',
		dot = false,
		removable = false,
		onremove,
		children
	}: {
		variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand';
		size?: 'sm' | 'md';
		dot?: boolean;
		removable?: boolean;
		onremove?: () => void;
		children: Snippet;
	} = $props();

	const variantClasses: Record<string, string> = {
		default: 'bg-[var(--color-neutral-100)] text-[var(--color-neutral-700)]',
		success: 'bg-green-50 text-green-700',
		warning: 'bg-yellow-50 text-yellow-700',
		error: 'bg-red-50 text-red-700',
		info: 'bg-blue-50 text-blue-700',
		brand: 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]'
	};

	const dotColors: Record<string, string> = {
		default: 'bg-[var(--color-neutral-400)]',
		success: 'bg-green-500',
		warning: 'bg-yellow-500',
		error: 'bg-red-500',
		info: 'bg-blue-500',
		brand: 'bg-[var(--color-primary-500)]'
	};

	const sizeClasses: Record<string, string> = {
		sm: 'px-1.5 py-0.5 text-[10px]',
		md: 'px-2 py-0.5 text-xs'
	};
</script>

<span
	class="inline-flex items-center gap-1 rounded-full font-medium {variantClasses[variant]} {sizeClasses[size]}"
>
	{#if dot}
		<span class="h-1.5 w-1.5 rounded-full {dotColors[variant]}"></span>
	{/if}

	{@render children()}

	{#if removable}
		<button
			type="button"
			onclick={onremove}
			class="ml-0.5 -mr-0.5 inline-flex items-center rounded-full p-0.5 hover:bg-black/10 transition-colors"
		>
			<Icon icon="ph:x-bold" width={10} />
		</button>
	{/if}
</span>
