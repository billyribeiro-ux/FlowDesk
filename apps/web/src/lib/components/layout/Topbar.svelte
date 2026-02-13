<script lang="ts">
	import Icon from '@iconify/svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Dropdown from '$lib/components/ui/Dropdown.svelte';
	import { getAuth, clearAuth } from '$lib/stores/auth.svelte';
	import { toggleCommandPalette } from '$lib/stores/ui.svelte';
	import { api, setAccessToken } from '$lib/api/client';
	import { goto } from '$app/navigation';

	const auth = getAuth();

	async function handleLogout() {
		await api.post('/auth/logout');
		setAccessToken(null);
		clearAuth();
		goto('/login');
	}

	const userMenuItems = [
		{ label: 'Profile', icon: 'ph:user-bold', onclick: () => goto('/settings/profile') },
		{ label: 'Settings', icon: 'ph:gear-bold', onclick: () => goto('/settings') },
		{ separator: true, label: '' },
		{ label: 'Log out', icon: 'ph:sign-out-bold', danger: true, onclick: handleLogout }
	];
</script>

<header class="flex h-14 items-center justify-between border-b border-[var(--color-neutral-200)] bg-white px-4 lg:px-6">
	<!-- Search -->
	<button
		type="button"
		onclick={toggleCommandPalette}
		class="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)] px-3 py-1.5 text-sm text-[var(--color-neutral-400)] transition-colors hover:border-[var(--color-neutral-300)] hover:bg-white"
	>
		<Icon icon="ph:magnifying-glass-bold" width={16} />
		<span class="hidden sm:inline">Search...</span>
		<kbd class="hidden rounded border border-[var(--color-neutral-200)] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-neutral-400)] sm:inline">
			⌘K
		</kbd>
	</button>

	<!-- Right side -->
	<div class="flex items-center gap-2">
		<!-- Notifications -->
		<button
			type="button"
			class="relative rounded-[var(--radius-md)] p-2 text-[var(--color-neutral-500)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-700)] transition-colors"
		>
			<Icon icon="ph:bell-bold" width={20} />
		</button>

		<!-- User menu -->
		<Dropdown items={userMenuItems}>
			{#snippet trigger()}
				<button type="button" class="flex items-center gap-2 rounded-[var(--radius-md)] p-1 hover:bg-[var(--color-neutral-50)] transition-colors">
					<Avatar
						name={auth.user?.name ?? 'User'}
						alt={auth.user?.name ?? 'User'}
						src={auth.user?.avatar_url}
						size="sm"
					/>
					<span class="hidden text-sm font-medium text-[var(--color-neutral-700)] lg:inline">
						{auth.user?.name ?? 'User'}
					</span>
					<Icon icon="ph:caret-down-bold" width={12} class="hidden text-[var(--color-neutral-400)] lg:inline" />
				</button>
			{/snippet}
		</Dropdown>
	</div>
</header>
