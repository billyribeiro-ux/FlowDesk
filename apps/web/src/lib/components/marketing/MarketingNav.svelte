<script lang="ts">
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	let scrolled = $state(false);
	let mobileOpen = $state(false);

	const links = [
		{ label: 'Features', href: '#features' },
		{ label: 'Pricing', href: '#pricing' },
		{ label: 'Demo', href: '/demo' }
	];

	function handleScroll() {
		scrolled = window.scrollY > 60;
	}

	function smoothScroll(e: MouseEvent, href: string) {
		if (!href.startsWith('#')) return;
		e.preventDefault();
		const el = document.querySelector(href);
		if (el) el.scrollIntoView({ behavior: 'smooth' });
		mobileOpen = false;
	}

	onMount(() => {
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	});
</script>

<nav
	class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
	class:bg-white={scrolled}
	class:shadow-sm={scrolled}
	class:border-b={scrolled}
	class:border-[var(--color-neutral-200)]={scrolled}
	data-nav
>
	<div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
		<!-- Logo -->
		<a href="/" class="flex items-center gap-2">
			<div class="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-600)]">
				<Icon icon="ph:squares-four-fill" width={18} class="text-white" />
			</div>
			<span class="font-display text-xl font-bold text-[var(--color-neutral-900)]">FlowDesk</span>
		</a>

		<!-- Desktop links -->
		<div class="hidden items-center gap-8 md:flex">
			{#each links as link}
				<a
					href={link.href}
					onclick={(e) => smoothScroll(e, link.href)}
					class="text-sm font-medium text-[var(--color-neutral-600)] transition-colors hover:text-[var(--color-neutral-900)]"
				>{link.label}</a>
			{/each}
		</div>

		<!-- Desktop CTAs -->
		<div class="hidden items-center gap-3 md:flex">
			<a href="/login" class="text-sm font-medium text-[var(--color-neutral-600)] transition-colors hover:text-[var(--color-neutral-900)]">Log in</a>
			<a href="/demo" class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-brand-600)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--color-brand-700)] hover:shadow-md">
				Try Free
				<Icon icon="ph:arrow-right-bold" width={14} />
			</a>
		</div>

		<!-- Mobile hamburger -->
		<button
			type="button"
			class="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-neutral-600)] transition-colors hover:bg-[var(--color-neutral-100)] md:hidden"
			onclick={() => (mobileOpen = !mobileOpen)}
			aria-label="Toggle menu"
		>
			<Icon icon={mobileOpen ? 'ph:x-bold' : 'ph:list-bold'} width={22} />
		</button>
	</div>

	<!-- Mobile drawer -->
	{#if mobileOpen}
		<div class="border-t border-[var(--color-neutral-200)] bg-white px-6 pb-6 pt-4 md:hidden">
			<div class="flex flex-col gap-4">
				{#each links as link}
					<a
						href={link.href}
						onclick={(e) => smoothScroll(e, link.href)}
						class="text-base font-medium text-[var(--color-neutral-700)] transition-colors hover:text-[var(--color-brand-600)]"
					>{link.label}</a>
				{/each}
				<hr class="border-[var(--color-neutral-200)]" />
				<a href="/login" class="text-base font-medium text-[var(--color-neutral-600)]">Log in</a>
				<a href="/demo" class="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-brand-600)] px-4 py-2.5 text-base font-semibold text-white">
					Try FlowDesk Free
					<Icon icon="ph:arrow-right-bold" width={16} />
				</a>
			</div>
		</div>
	{/if}
</nav>
