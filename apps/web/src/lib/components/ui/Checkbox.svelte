<script lang="ts">
	let {
		name,
		label,
		checked = $bindable(false),
		disabled = false,
		indeterminate = false,
		description,
		onchange
	}: {
		name: string;
		label: string;
		checked?: boolean;
		disabled?: boolean;
		indeterminate?: boolean;
		description?: string;
		onchange?: (checked: boolean) => void;
	} = $props();

	function handleChange(e: Event) {
		const target = e.target as HTMLInputElement;
		checked = target.checked;
		onchange?.(target.checked);
	}
</script>

<label class="flex items-start gap-3 {disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}">
	<input
		type="checkbox"
		{name}
		bind:checked
		{disabled}
		{indeterminate}
		onchange={handleChange}
		class="mt-0.5 h-4 w-4 rounded border-[var(--color-neutral-300)] text-[var(--color-primary-600)] focus:ring-[var(--color-primary-500)] focus:ring-2 focus:ring-offset-0"
	/>
	<div class="flex flex-col">
		<span class="text-sm font-medium text-[var(--color-neutral-700)]">{label}</span>
		{#if description}
			<span class="text-xs text-[var(--color-neutral-500)]">{description}</span>
		{/if}
	</div>
</label>
