<script lang="ts">
	import Icon from '@iconify/svelte';
	import { page } from '$app/stores';
	import { getUi, toggleSidebarCollapse } from '$lib/stores/ui.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import { getAuth } from '$lib/stores/auth.svelte';

	const ui = getUi();
	const auth = getAuth();

	const isDemo = $derived($page.url.pathname.startsWith('/demo'));
	const prefix = $derived(isDemo ? '/demo' : '');

	const baseNavItems = [
		{ label: 'Dashboard', icon: 'ph:house-bold', path: '/dashboard' },
		{ label: 'Clients', icon: 'ph:users-bold', path: '/clients' },
		{ label: 'Projects', icon: 'ph:folder-bold', path: '/projects' },
		{ label: 'Tasks', icon: 'ph:kanban-bold', path: '/tasks' },
		{ label: 'Time', icon: 'ph:clock-bold', path: '/time' },
		{ label: 'Invoices', icon: 'ph:invoice-bold', path: '/invoices' },
		{ label: 'Proposals', icon: 'ph:file-text-bold', path: '/proposals' },
		{ label: 'Messages', icon: 'ph:chat-circle-bold', path: '/messages' },
		{ label: 'Files', icon: 'ph:paperclip-bold', path: '/files' },
		{ label: 'Bookings', icon: 'ph:calendar-bold', path: '/bookings' }
	];

	const navItems = $derived(baseNavItems.map(i => ({ ...i, href: prefix + i.path })));

	const baseBottomItems = [
		{ label: 'Settings', icon: 'ph:gear-bold', path: '/settings' }
	];

	const bottomItems = $derived(baseBottomItems.map(i => ({ ...i, href: prefix + i.path })));

	function isActive(href: string, pathname: string): boolean {
		if (href === prefix + '/dashboard') return pathname === prefix + '/dashboard';
		return pathname.startsWith(href);
	}
</script>

<aside
	class="flex h-screen flex-col border-r border-[var(--color-neutral-200)] bg-white transition-all duration-300 {ui.sidebarCollapsed ? 'w-16' : 'w-60'}"
>
	<!-- Logo -->
	<div class="flex h-14 items-center border-b border-[var(--color-neutral-200)] px-4 {ui.sidebarCollapsed ? 'justify-center' : 'gap-2'}">
		{#if ui.sidebarCollapsed}
			<span class="text-lg font-bold text-[var(--color-primary-600)]">F</span>
		{:else}
			<span class="text-lg font-bold text-[var(--color-primary-600)]">FlowDesk</span>
		{/if}
	</div>

	<!-- Nav items -->
	<nav class="flex-1 overflow-y-auto px-2 py-3">
		<ul class="flex flex-col gap-0.5">
			{#each navItems as item}
				{@const active = isActive(item.href, $page.url.pathname)}
				<li>
					{#if ui.sidebarCollapsed}
						<Tooltip content={item.label} side="right">
							<a
								href={item.href}
								class="flex items-center justify-center rounded-[var(--radius-md)] p-2 transition-colors
									{active
									? 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]'
									: 'text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-900)]'}"
							>
								<Icon icon={item.icon} width={20} />
							</a>
						</Tooltip>
					{:else}
						<a
							href={item.href}
							class="flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors
								{active
								? 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]'
								: 'text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-900)]'}"
						>
							<Icon icon={item.icon} width={20} />
							{item.label}
						</a>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>

	<!-- Bottom section -->
	<div class="border-t border-[var(--color-neutral-200)] px-2 py-3">
		{#each bottomItems as item}
			{@const active = isActive(item.href, $page.url.pathname)}
			{#if ui.sidebarCollapsed}
				<Tooltip content={item.label} side="right">
					<a
						href={item.href}
						class="flex items-center justify-center rounded-[var(--radius-md)] p-2 transition-colors
							{active
							? 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]'
							: 'text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-900)]'}"
					>
						<Icon icon={item.icon} width={20} />
					</a>
				</Tooltip>
			{:else}
				<a
					href={item.href}
					class="flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors
						{active
						? 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]'
						: 'text-[var(--color-neutral-600)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-900)]'}"
				>
					<Icon icon={item.icon} width={20} />
					{item.label}
				</a>
			{/if}
		{/each}

		<!-- Collapse toggle -->
		<button
			type="button"
			onclick={toggleSidebarCollapse}
			class="mt-2 flex w-full items-center {ui.sidebarCollapsed ? 'justify-center' : 'gap-3 px-3'} rounded-[var(--radius-md)] py-2 text-sm text-[var(--color-neutral-400)] hover:bg-[var(--color-neutral-50)] hover:text-[var(--color-neutral-600)] transition-colors"
		>
			<Icon icon={ui.sidebarCollapsed ? 'ph:caret-right-bold' : 'ph:caret-left-bold'} width={16} />
			{#if !ui.sidebarCollapsed}
				<span>Collapse</span>
			{/if}
		</button>
	</div>
</aside>
