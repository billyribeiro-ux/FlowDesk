<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@iconify/svelte';
	import { dropdownIn } from '$lib/animations/gsap-config';

	let {
		trigger,
		items,
		align = 'start',
		side = 'bottom'
	}: {
		trigger: Snippet;
		items: Array<{
			label: string;
			icon?: string;
			shortcut?: string;
			danger?: boolean;
			disabled?: boolean;
			separator?: boolean;
			onclick?: () => void;
		}>;
		align?: 'start' | 'end';
		side?: 'bottom' | 'top';
	} = $props();

	let open = $state(false);
	let menuEl: HTMLElement | undefined = $state();

	function toggle() {
		open = !open;
	}

	function close() {
		open = false;
	}

	function handleItemClick(item: (typeof items)[0]) {
		if (item.disabled || item.separator) return;
		item.onclick?.();
		close();
	}

	$effect(() => {
		if (open && menuEl) {
			dropdownIn(menuEl);
		}
	});

	$effect(() => {
		if (!open) return;

		function handleClickOutside(e: MouseEvent) {
			if (menuEl && !menuEl.contains(e.target as Node)) {
				const trigger = menuEl.parentElement?.querySelector('[data-dropdown-trigger]');
				if (trigger && !trigger.contains(e.target as Node)) {
					close();
				}
			}
		}

		document.addEventListener('click', handleClickOutside);
		return () => document.removeEventListener('click', handleClickOutside);
	});

	const alignClass = $derived(align === 'end' ? 'right-0' : 'left-0');
	const sideClass = $derived(side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1');
</script>

<div class="relative inline-flex">
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div data-dropdown-trigger onclick={toggle}>
		{@render trigger()}
	</div>

	{#if open}
		<div
			bind:this={menuEl}
			class="absolute z-[var(--z-dropdown)] min-w-[180px] rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white py-1 shadow-[var(--shadow-lg)] {alignClass} {sideClass}"
			role="menu"
		>
			{#each items as item}
				{#if item.separator}
					<div class="my-1 border-t border-[var(--color-neutral-100)]"></div>
				{:else}
					<button
						type="button"
						role="menuitem"
						disabled={item.disabled}
						onclick={() => handleItemClick(item)}
						class="flex w-full items-center gap-2 px-3 py-1.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed
							{item.danger
							? 'text-[var(--color-error)] hover:bg-red-50'
							: 'text-[var(--color-neutral-700)] hover:bg-[var(--color-neutral-50)]'}"
					>
						{#if item.icon}
							<Icon icon={item.icon} width={16} />
						{/if}
						<span class="flex-1 text-left">{item.label}</span>
						{#if item.shortcut}
							<span class="text-xs text-[var(--color-neutral-400)]">{item.shortcut}</span>
						{/if}
					</button>
				{/if}
			{/each}
		</div>
	{/if}
</div>
