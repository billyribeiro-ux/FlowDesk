<script lang="ts">
	import Icon from '@iconify/svelte';

	let {
		tabs,
		activeTab = $bindable(''),
		onchange,
		variant = 'underline'
	}: {
		tabs: Array<{ id: string; label: string; icon?: string; badge?: string | number; disabled?: boolean }>;
		activeTab: string;
		onchange: (tabId: string) => void;
		variant?: 'underline' | 'pills';
	} = $props();

	function handleClick(tabId: string) {
		activeTab = tabId;
		onchange(tabId);
	}
</script>

<div class="flex {variant === 'underline' ? 'border-b border-[var(--color-neutral-200)]' : 'gap-1'}" role="tablist">
	{#each tabs as tab}
		<button
			type="button"
			role="tab"
			aria-selected={activeTab === tab.id}
			disabled={tab.disabled}
			onclick={() => handleClick(tab.id)}
			class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed
				{variant === 'underline'
				? activeTab === tab.id
					? 'border-b-2 border-[var(--color-primary-600)] text-[var(--color-primary-600)] -mb-px'
					: 'text-[var(--color-neutral-500)] hover:text-[var(--color-neutral-700)] hover:border-b-2 hover:border-[var(--color-neutral-300)] -mb-px'
				: activeTab === tab.id
					? 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)] rounded-[var(--radius-md)]'
					: 'text-[var(--color-neutral-500)] hover:text-[var(--color-neutral-700)] hover:bg-[var(--color-neutral-50)] rounded-[var(--radius-md)]'}"
		>
			{#if tab.icon}
				<Icon icon={tab.icon} width={16} />
			{/if}
			{tab.label}
			{#if tab.badge !== undefined}
				<span class="ml-1 rounded-full bg-[var(--color-neutral-100)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-neutral-600)]">
					{tab.badge}
				</span>
			{/if}
		</button>
	{/each}
</div>
