<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@iconify/svelte';
	import { modalIn, modalOut } from '$lib/animations/gsap-config';

	let {
		open = $bindable(false),
		onclose,
		title,
		description,
		size = 'md',
		closeOnOverlayClick = true,
		closeOnEscape = true,
		showCloseButton = true,
		children,
		footer
	}: {
		open?: boolean;
		onclose: () => void;
		title?: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
		closeOnOverlayClick?: boolean;
		closeOnEscape?: boolean;
		showCloseButton?: boolean;
		children: Snippet;
		footer?: Snippet;
	} = $props();

	const sizeClasses: Record<string, string> = {
		sm: 'max-w-sm',
		md: 'max-w-lg',
		lg: 'max-w-2xl',
		xl: 'max-w-4xl',
		full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]'
	};

	let overlayEl: HTMLElement | undefined = $state();
	let contentEl: HTMLElement | undefined = $state();

	function handleKeydown(e: KeyboardEvent) {
		if (closeOnEscape && e.key === 'Escape') {
			onclose();
		}
	}

	function handleOverlayClick() {
		if (closeOnOverlayClick) {
			onclose();
		}
	}

	$effect(() => {
		if (open) {
			document.body.style.overflow = 'hidden';
			if (overlayEl && contentEl) {
				modalIn(overlayEl, contentEl);
			}
		} else {
			document.body.style.overflow = '';
		}

		return () => {
			document.body.style.overflow = '';
		};
	});
</script>

<svelte:window onkeydown={open ? handleKeydown : undefined} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4">
		<div
			bind:this={overlayEl}
			class="absolute inset-0 bg-black/50"
			onclick={handleOverlayClick}
		></div>

		<div
			bind:this={contentEl}
			class="relative w-full rounded-[var(--radius-lg)] bg-white shadow-[var(--shadow-xl)] {sizeClasses[size]}"
			role="dialog"
			aria-modal="true"
			aria-labelledby={title ? 'modal-title' : undefined}
		>
			{#if title || showCloseButton}
				<div class="flex items-start justify-between border-b border-[var(--color-neutral-200)] px-6 py-4">
					<div>
						{#if title}
							<h2 id="modal-title" class="text-lg font-semibold text-[var(--color-neutral-900)]">
								{title}
							</h2>
						{/if}
						{#if description}
							<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{description}</p>
						{/if}
					</div>
					{#if showCloseButton}
						<button
							type="button"
							onclick={onclose}
							class="rounded-[var(--radius-md)] p-1 text-[var(--color-neutral-400)] hover:text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-100)] transition-colors"
						>
							<Icon icon="ph:x-bold" width={20} />
						</button>
					{/if}
				</div>
			{/if}

			<div class="px-6 py-4 overflow-y-auto max-h-[60vh]">
				{@render children()}
			</div>

			{#if footer}
				<div class="border-t border-[var(--color-neutral-200)] px-6 py-4">
					{@render footer()}
				</div>
			{/if}
		</div>
	</div>
{/if}
