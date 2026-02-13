<script lang="ts">
	import Icon from '@iconify/svelte';
	import Button from './Button.svelte';
	import Modal from './Modal.svelte';

	let {
		open = $bindable(false),
		title,
		description,
		confirmLabel = 'Confirm',
		cancelLabel = 'Cancel',
		variant = 'default',
		loading = false,
		onconfirm,
		oncancel
	}: {
		open?: boolean;
		title: string;
		description: string;
		confirmLabel?: string;
		cancelLabel?: string;
		variant?: 'danger' | 'warning' | 'default';
		loading?: boolean;
		onconfirm: () => void;
		oncancel: () => void;
	} = $props();

	const iconMap: Record<string, string> = {
		danger: 'ph:warning-fill',
		warning: 'ph:warning-fill',
		default: 'ph:info-fill'
	};

	const iconColorMap: Record<string, string> = {
		danger: 'text-[var(--color-error)]',
		warning: 'text-[var(--color-warning)]',
		default: 'text-[var(--color-primary-600)]'
	};

	const buttonVariantMap: Record<string, 'danger' | 'primary'> = {
		danger: 'danger',
		warning: 'primary',
		default: 'primary'
	};
</script>

<Modal {open} onclose={oncancel} size="sm" showCloseButton={false}>
	<div class="flex flex-col items-center text-center">
		<div class="mb-4 rounded-full bg-[var(--color-neutral-100)] p-3">
			<Icon icon={iconMap[variant]} width={28} class={iconColorMap[variant]} />
		</div>
		<h3 class="text-lg font-semibold text-[var(--color-neutral-900)]">{title}</h3>
		<p class="mt-2 text-sm text-[var(--color-neutral-500)]">{description}</p>
	</div>

	{#snippet footer()}
		<div class="flex gap-3 justify-end">
			<Button variant="secondary" onclick={oncancel} disabled={loading}>
				{cancelLabel}
			</Button>
			<Button variant={buttonVariantMap[variant]} onclick={onconfirm} {loading}>
				{confirmLabel}
			</Button>
		</div>
	{/snippet}
</Modal>
