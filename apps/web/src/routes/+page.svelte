<script lang="ts">
	import Icon from '@iconify/svelte';
</script>

<svelte:head>
	<title>FlowDesk — The Operating System for Independent Professionals</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-white">
	<!-- Nav -->
	<header class="flex items-center justify-between px-6 py-4 lg:px-12">
		<span class="text-xl font-bold text-[var(--color-primary-600)]">FlowDesk</span>
		<div class="flex items-center gap-3">
			<a href="/login" class="text-sm font-medium text-[var(--color-neutral-600)] hover:text-[var(--color-neutral-900)] transition-colors">Log in</a>
			<a href="/register" class="rounded-[var(--radius-md)] bg-[var(--color-primary-600)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-700)] transition-colors">Get started free</a>
		</div>
	</header>

	<!-- Hero -->
	<main class="flex flex-1 flex-col items-center justify-center px-6 text-center">
		<div class="inline-flex items-center gap-2 rounded-full border border-[var(--color-primary-200)] bg-[var(--color-primary-50)] px-4 py-1.5 text-sm font-medium text-[var(--color-primary-700)]">
			<Icon icon="ph:sparkle-bold" width={14} />
			No signup required — try it instantly
		</div>

		<h1 class="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-[var(--color-neutral-900)] sm:text-5xl lg:text-6xl">
			The operating system for
			<span class="text-[var(--color-primary-600)]">independent professionals</span>
		</h1>

		<p class="mt-4 max-w-xl text-lg text-[var(--color-neutral-500)]">
			One branded portal replaces the 7+ disconnected tools you juggle. Proposals, projects, invoices, payments, messaging — all in one place.
		</p>

		<div class="mt-8 flex flex-col items-center gap-3 sm:flex-row">
			<a
				href="/demo"
				class="inline-flex items-center gap-2 rounded-[var(--radius-lg)] bg-[var(--color-primary-600)] px-6 py-3 text-base font-semibold text-white shadow-lg shadow-[var(--color-primary-600)]/25 hover:bg-[var(--color-primary-700)] transition-all hover:shadow-xl hover:shadow-[var(--color-primary-600)]/30"
			>
				Try FlowDesk Free
				<Icon icon="ph:arrow-right-bold" width={18} />
			</a>
			<a
				href="/register"
				class="inline-flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--color-neutral-300)] bg-white px-6 py-3 text-base font-medium text-[var(--color-neutral-700)] hover:bg-[var(--color-neutral-50)] transition-colors"
			>
				Create account
			</a>
		</div>

		<p class="mt-4 text-xs text-[var(--color-neutral-400)]">Free forever for solo freelancers · No credit card required</p>

		<!-- Feature highlights -->
		<div class="mt-16 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
			{#each [
				{ icon: 'ph:kanban-bold', title: 'Project Management', desc: 'Kanban boards, tasks, milestones, and time tracking in one view.' },
				{ icon: 'ph:invoice-bold', title: 'Invoicing & Payments', desc: 'Professional invoices with one-click payment via Stripe.' },
				{ icon: 'ph:chart-line-up-bold', title: 'Financial Dashboard', desc: 'Revenue trends, utilization rates, and cash flow forecasts.' }
			] as feature}
				<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6 text-left">
					<div class="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-50)]">
						<Icon icon={feature.icon} width={20} class="text-[var(--color-primary-600)]" />
					</div>
					<h3 class="mt-3 text-sm font-semibold text-[var(--color-neutral-900)]">{feature.title}</h3>
					<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{feature.desc}</p>
				</div>
			{/each}
		</div>
	</main>

	<!-- Footer -->
	<footer class="border-t border-[var(--color-neutral-200)] px-6 py-6 text-center text-xs text-[var(--color-neutral-400)]">
		© {new Date().getFullYear()} FlowDesk. Built for freelancers, by freelancers.
	</footer>
</div>
