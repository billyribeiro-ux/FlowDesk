<script lang="ts">
	import Icon from '@iconify/svelte';

	let {
		type = 'text',
		name,
		label,
		placeholder,
		value = $bindable(''),
		error,
		hint,
		disabled = false,
		readonly = false,
		required = false,
		icon,
		maxlength,
		autocomplete,
		oninput,
		onblur
	}: {
		type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'date' | 'datetime-local';
		name: string;
		label?: string;
		placeholder?: string;
		value?: string | number;
		error?: string;
		hint?: string;
		disabled?: boolean;
		readonly?: boolean;
		required?: boolean;
		icon?: string;
		maxlength?: number;
		autocomplete?: string;
		oninput?: (e: Event) => void;
		onblur?: (e: FocusEvent) => void;
	} = $props();
</script>

<div class="flex flex-col gap-1.5">
	{#if label}
		<label for={name} class="text-sm font-medium text-[var(--color-neutral-700)]">
			{label}
			{#if required}<span class="text-[var(--color-error)]">*</span>{/if}
		</label>
	{/if}

	<div class="relative">
		{#if icon}
			<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
				<Icon {icon} width={18} class="text-[var(--color-neutral-400)]" />
			</div>
		{/if}

		<input
			{type}
			{name}
			id={name}
			{placeholder}
			bind:value
			{disabled}
			{readonly}
			{required}
			{maxlength}
			{autocomplete}
			{oninput}
			{onblur}
			class="w-full rounded-[var(--radius-md)] border bg-white px-3 py-2 text-sm text-[var(--color-neutral-900)] placeholder:text-[var(--color-neutral-400)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 {icon ? 'pl-10' : ''} {error ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]/30' : 'border-[var(--color-neutral-300)] focus:border-[var(--color-primary-500)] focus:ring-[var(--color-primary-500)]/30'}"
		/>
	</div>

	{#if error}
		<p class="text-xs text-[var(--color-error)]">{error}</p>
	{:else if hint}
		<p class="text-xs text-[var(--color-neutral-500)]">{hint}</p>
	{/if}
</div>
