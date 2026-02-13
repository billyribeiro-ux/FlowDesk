<script lang="ts">
	let {
		name,
		label,
		placeholder,
		value = $bindable(''),
		error,
		hint,
		disabled = false,
		required = false,
		rows = 4,
		maxlength,
		resize = 'vertical',
		oninput
	}: {
		name: string;
		label?: string;
		placeholder?: string;
		value?: string;
		error?: string;
		hint?: string;
		disabled?: boolean;
		required?: boolean;
		rows?: number;
		maxlength?: number;
		resize?: 'none' | 'vertical' | 'both';
		oninput?: (e: Event) => void;
	} = $props();

	const resizeClass: Record<string, string> = {
		none: 'resize-none',
		vertical: 'resize-y',
		both: 'resize'
	};
</script>

<div class="flex flex-col gap-1.5">
	{#if label}
		<label for={name} class="text-sm font-medium text-[var(--color-neutral-700)]">
			{label}
			{#if required}<span class="text-[var(--color-error)]">*</span>{/if}
		</label>
	{/if}

	<textarea
		{name}
		id={name}
		{placeholder}
		bind:value
		{disabled}
		{required}
		{rows}
		{maxlength}
		{oninput}
		class="w-full rounded-[var(--radius-md)] border bg-white px-3 py-2 text-sm text-[var(--color-neutral-900)] placeholder:text-[var(--color-neutral-400)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 {resizeClass[resize]} {error ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]/30' : 'border-[var(--color-neutral-300)] focus:border-[var(--color-primary-500)] focus:ring-[var(--color-primary-500)]/30'}"
	></textarea>

	{#if error}
		<p class="text-xs text-[var(--color-error)]">{error}</p>
	{:else if hint}
		<p class="text-xs text-[var(--color-neutral-500)]">{hint}</p>
	{/if}
</div>
