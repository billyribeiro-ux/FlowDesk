<script lang="ts">
	import Icon from '@iconify/svelte';
	import { toastIn } from '$lib/animations/gsap-config';
	import { getToasts, dismiss } from '$lib/stores/toast.svelte';

	const state = getToasts();

	const iconMap: Record<string, string> = {
		success: 'ph:check-circle-fill',
		error: 'ph:x-circle-fill',
		warning: 'ph:warning-fill',
		info: 'ph:info-fill'
	};

	const colorMap: Record<string, string> = {
		success: 'text-green-500',
		error: 'text-red-500',
		warning: 'text-yellow-500',
		info: 'text-blue-500'
	};

	function onMount(node: HTMLElement) {
		toastIn(node);
	}
</script>

{#if state.items.length > 0}
	<div class="fixed bottom-4 right-4 z-[var(--z-toast)] flex flex-col gap-2 max-w-sm">
		{#each state.items.slice(-5) as item (item.id)}
			<div
				use:onMount
				class="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-4 shadow-[var(--shadow-lg)]"
				role="alert"
			>
				<Icon icon={iconMap[item.variant]} width={20} class={colorMap[item.variant]} />
				<div class="flex-1 min-w-0">
					<p class="text-sm font-medium text-[var(--color-neutral-900)]">{item.title}</p>
					{#if item.description}
						<p class="mt-0.5 text-xs text-[var(--color-neutral-500)]">{item.description}</p>
					{/if}
					{#if item.action}
						<button
							type="button"
							onclick={item.action.onclick}
							class="mt-1.5 text-xs font-medium text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)]"
						>
							{item.action.label}
						</button>
					{/if}
				</div>
				<button
					type="button"
					onclick={() => dismiss(item.id)}
					class="text-[var(--color-neutral-400)] hover:text-[var(--color-neutral-600)] transition-colors"
				>
					<Icon icon="ph:x-bold" width={14} />
				</button>
			</div>
		{/each}
	</div>
{/if}
