<script lang="ts">
	import { getDemo } from '$lib/demo/store.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	const demo = getDemo();
</script>

<svelte:head><title>Settings — FlowDesk Demo</title></svelte:head>

<div class="max-w-3xl">
	<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Settings</h1>
	<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Manage your account and organization settings</p>

	<!-- Profile -->
	<div class="mt-6 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
		<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Profile</h2>
		<div class="mt-4 flex items-center gap-4">
			<Avatar name={demo.user.name} size="lg" />
			<div>
				<p class="text-sm font-medium text-[var(--color-neutral-900)]">{demo.user.name}</p>
				<p class="text-xs text-[var(--color-neutral-500)]">{demo.user.email}</p>
				<Badge variant="brand" size="sm">{demo.user.role}</Badge>
			</div>
		</div>
	</div>

	<!-- Organization -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
		<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Organization</h2>
		<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<p class="text-sm text-[var(--color-neutral-500)]">Name</p>
				<p class="mt-0.5 text-sm font-medium text-[var(--color-neutral-900)]">{demo.organization.name}</p>
			</div>
			<div>
				<p class="text-sm text-[var(--color-neutral-500)]">Plan</p>
				<p class="mt-0.5"><Badge variant="brand">{demo.organization.plan_tier}</Badge></p>
			</div>
			<div>
				<p class="text-sm text-[var(--color-neutral-500)]">Slug</p>
				<p class="mt-0.5 text-sm font-medium text-[var(--color-neutral-900)]">{demo.organization.slug}</p>
			</div>
			<div>
				<p class="text-sm text-[var(--color-neutral-500)]">Brand Color</p>
				<div class="mt-0.5 flex items-center gap-2">
					<div class="h-5 w-5 rounded" style="background-color: {demo.organization.brand_settings.primary_color}"></div>
					<span class="text-sm text-[var(--color-neutral-700)]">{demo.organization.brand_settings.primary_color}</span>
				</div>
			</div>
		</div>
	</div>

	<!-- Actions -->
	<div class="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
		<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Ready to get started?</h2>
		<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Create your free account to unlock all features with your own data.</p>
		<div class="mt-4">
			<a href="/register">
				<Button variant="primary" icon="ph:rocket-launch-bold">Create free account</Button>
			</a>
		</div>
	</div>
</div>
