<script lang="ts">
	let {
		name,
		label,
		checked = $bindable(false),
		disabled = false,
		size = 'md',
		description,
		onchange
	}: {
		name: string;
		label: string;
		checked?: boolean;
		disabled?: boolean;
		size?: 'sm' | 'md';
		description?: string;
		onchange?: (checked: boolean) => void;
	} = $props();

	function toggle() {
		if (disabled) return;
		checked = !checked;
		onchange?.(checked);
	}

	const trackSize = $derived(size === 'sm' ? 'h-5 w-9' : 'h-6 w-11');
	const thumbSize = $derived(size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5');
	const thumbTranslate = $derived(
		checked ? (size === 'sm' ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0.5'
	);
</script>

<label class="flex items-start gap-3 {disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}">
	<input type="checkbox" {name} bind:checked class="sr-only" {disabled} />
	<button
		type="button"
		role="switch"
		aria-checked={checked}
		onclick={toggle}
		class="relative inline-flex shrink-0 rounded-full transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-500)] focus-visible:ring-offset-2 {trackSize} {checked ? 'bg-[var(--color-primary-600)]' : 'bg-[var(--color-neutral-200)]'}"
	>
		<span
			class="pointer-events-none inline-block rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out {thumbSize} {thumbTranslate}"
			style="margin-top: 3px;"
		></span>
	</button>
	<div class="flex flex-col">
		<span class="text-sm font-medium text-[var(--color-neutral-700)]">{label}</span>
		{#if description}
			<span class="text-xs text-[var(--color-neutral-500)]">{description}</span>
		{/if}
	</div>
</label>
