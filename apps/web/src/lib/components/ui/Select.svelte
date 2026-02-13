<script lang="ts">
	import Icon from '@iconify/svelte';

	let {
		name,
		label,
		options,
		value = $bindable(''),
		placeholder,
		error,
		disabled = false,
		required = false,
		onchange
	}: {
		name: string;
		label?: string;
		options: Array<{ value: string; label: string; disabled?: boolean }>;
		value?: string;
		placeholder?: string;
		error?: string;
		disabled?: boolean;
		required?: boolean;
		onchange?: (value: string) => void;
	} = $props();

	function handleChange(e: Event) {
		const target = e.target as HTMLSelectElement;
		value = target.value;
		onchange?.(target.value);
	}
</script>

<div class="flex flex-col gap-1.5">
	{#if label}
		<label for={name} class="text-sm font-medium text-[var(--color-neutral-700)]">
			{label}
			{#if required}<span class="text-[var(--color-error)]">*</span>{/if}
		</label>
	{/if}

	<div class="relative">
		<select
			{name}
			id={name}
			{disabled}
			{required}
			{value}
			onchange={handleChange}
			class="w-full appearance-none rounded-[var(--radius-md)] border bg-white px-3 py-2 pr-10 text-sm text-[var(--color-neutral-900)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 {error ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]/30' : 'border-[var(--color-neutral-300)] focus:border-[var(--color-primary-500)] focus:ring-[var(--color-primary-500)]/30'}"
		>
			{#if placeholder}
				<option value="" disabled selected>{placeholder}</option>
			{/if}
			{#each options as opt}
				<option value={opt.value} disabled={opt.disabled}>{opt.label}</option>
			{/each}
		</select>
		<div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
			<Icon icon="ph:caret-down-bold" width={14} class="text-[var(--color-neutral-400)]" />
		</div>
	</div>

	{#if error}
		<p class="text-xs text-[var(--color-error)]">{error}</p>
	{/if}
</div>
