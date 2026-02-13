<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@iconify/svelte';

	let {
		variant = 'primary',
		size = 'md',
		disabled = false,
		loading = false,
		fullWidth = false,
		icon,
		iconPosition = 'left',
		type = 'button',
		onclick,
		children
	}: {
		variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'link';
		size?: 'xs' | 'sm' | 'md' | 'lg';
		disabled?: boolean;
		loading?: boolean;
		fullWidth?: boolean;
		icon?: string;
		iconPosition?: 'left' | 'right';
		type?: 'button' | 'submit' | 'reset';
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
	} = $props();

	const sizeClasses: Record<string, string> = {
		xs: 'px-2 py-1 text-xs gap-1',
		sm: 'px-3 py-1.5 text-sm gap-1.5',
		md: 'px-4 py-2 text-sm gap-2',
		lg: 'px-6 py-3 text-base gap-2'
	};

	const variantClasses: Record<string, string> = {
		primary:
			'bg-[var(--color-primary-600)] text-white hover:bg-[var(--color-primary-700)] focus-visible:ring-[var(--color-primary-500)]',
		secondary:
			'bg-[var(--color-neutral-100)] text-[var(--color-neutral-700)] hover:bg-[var(--color-neutral-200)] border border-[var(--color-neutral-300)] focus-visible:ring-[var(--color-primary-500)]',
		ghost:
			'text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-100)] hover:text-[var(--color-neutral-900)] focus-visible:ring-[var(--color-primary-500)]',
		danger:
			'bg-[var(--color-error)] text-white hover:bg-red-700 focus-visible:ring-red-500',
		success:
			'bg-[var(--color-success)] text-white hover:bg-green-700 focus-visible:ring-green-500',
		link: 'text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)] underline-offset-4 hover:underline p-0'
	};

	const iconSizes: Record<string, number> = {
		xs: 14,
		sm: 16,
		md: 18,
		lg: 20
	};
</script>

<button
	{type}
	{disabled}
	class="inline-flex items-center justify-center rounded-[var(--radius-md)] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 {sizeClasses[size]} {variantClasses[variant]} {fullWidth ? 'w-full' : ''}"
	onclick={loading ? undefined : onclick}
>
	{#if loading}
		<svg
			class="animate-spin"
			width={iconSizes[size]}
			height={iconSizes[size]}
			viewBox="0 0 24 24"
			fill="none"
		>
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
			<path
				class="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
			/>
		</svg>
	{:else if icon && iconPosition === 'left'}
		<Icon {icon} width={iconSizes[size]} />
	{/if}

	{@render children()}

	{#if !loading && icon && iconPosition === 'right'}
		<Icon {icon} width={iconSizes[size]} />
	{/if}
</button>
