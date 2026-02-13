<script lang="ts">
	let {
		src,
		alt,
		name,
		size = 'md',
		status
	}: {
		src?: string | null;
		alt: string;
		name: string;
		size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
		status?: 'online' | 'offline' | 'away' | 'busy' | null;
	} = $props();

	const sizeClasses: Record<string, string> = {
		xs: 'h-6 w-6 text-[10px]',
		sm: 'h-8 w-8 text-xs',
		md: 'h-10 w-10 text-sm',
		lg: 'h-12 w-12 text-base',
		xl: 'h-16 w-16 text-lg'
	};

	const statusColors: Record<string, string> = {
		online: 'bg-green-500',
		offline: 'bg-[var(--color-neutral-400)]',
		away: 'bg-yellow-500',
		busy: 'bg-red-500'
	};

	const statusSizes: Record<string, string> = {
		xs: 'h-1.5 w-1.5',
		sm: 'h-2 w-2',
		md: 'h-2.5 w-2.5',
		lg: 'h-3 w-3',
		xl: 'h-3.5 w-3.5'
	};

	const initials = $derived(
		name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2)
	);

	let imgError = $state(false);
</script>

<div class="relative inline-flex shrink-0">
	{#if src && !imgError}
		<img
			{src}
			{alt}
			class="rounded-full object-cover {sizeClasses[size]}"
			onerror={() => (imgError = true)}
		/>
	{:else}
		<div
			class="inline-flex items-center justify-center rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)] font-medium {sizeClasses[size]}"
		>
			{initials}
		</div>
	{/if}

	{#if status}
		<span
			class="absolute bottom-0 right-0 block rounded-full ring-2 ring-white {statusColors[status]} {statusSizes[size]}"
		></span>
	{/if}
</div>
