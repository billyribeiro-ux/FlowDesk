<script lang="ts">
	import { getAuth } from '$lib/stores/auth.svelte';
	import { api } from '$lib/api/client';
	import type { RevenueData, OutstandingData, UtilizationData, ForecastData } from '$lib/api/types';
	import { formatCurrency } from '$lib/utils/format';
	import { getTimer, loadRunningTimer, formatElapsed } from '$lib/stores/timer.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';

	const auth = getAuth();
	const timer = getTimer();

	let revenue = $state<RevenueData | null>(null);
	let outstanding = $state<OutstandingData | null>(null);
	let utilization = $state<UtilizationData | null>(null);
	let forecast = $state<ForecastData | null>(null);
	let loading = $state(true);

	async function loadAnalytics() {
		loading = true;
		const [revRes, outRes, utilRes, foreRes] = await Promise.all([
			api.get<RevenueData>('/analytics/revenue?period=month'),
			api.get<OutstandingData>('/analytics/outstanding'),
			api.get<UtilizationData>('/analytics/utilization?period=week'),
			api.get<ForecastData>('/analytics/forecast')
		]);

		if (revRes.ok) revenue = revRes.data;
		if (outRes.ok) outstanding = outRes.data;
		if (utilRes.ok) utilization = utilRes.data;
		if (foreRes.ok) forecast = foreRes.data;
		loading = false;
	}

	onMount(() => {
		loadRunningTimer();
		loadAnalytics();
	});
</script>

<svelte:head>
	<title>Dashboard — FlowDesk</title>
</svelte:head>

<div>
	<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">
		Welcome back{auth.user?.name ? `, ${auth.user.name}` : ''}
	</h1>
	<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Here's what's happening with your business today.</p>

	<!-- Running timer banner -->
	{#if timer.running}
		<div class="mt-4 flex items-center gap-3 rounded-[var(--radius-lg)] border border-green-200 bg-green-50 px-5 py-3">
			<span class="relative flex h-2.5 w-2.5">
				<span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
				<span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500"></span>
			</span>
			<span class="text-sm font-medium text-green-800">Timer running</span>
			<span class="font-mono text-lg font-bold text-green-900">{formatElapsed(timer.elapsed)}</span>
			{#if timer.running.description}
				<span class="text-sm text-green-700">— {timer.running.description}</span>
			{/if}
			<a href="/time" class="ml-auto text-sm font-medium text-green-700 hover:text-green-900">View →</a>
		</div>
	{/if}

	<!-- Stats grid -->
	{#if loading}
		<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each Array(4) as _}
				<Skeleton variant="rectangular" height="120px" />
			{/each}
		</div>
	{:else}
		<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5">
				<div class="flex items-center justify-between">
					<span class="text-sm font-medium text-[var(--color-neutral-500)]">Total Revenue</span>
					<div class="rounded-[var(--radius-md)] bg-[var(--color-primary-50)] p-2">
						<Icon icon="ph:currency-dollar-bold" width={18} class="text-[var(--color-primary-600)]" />
					</div>
				</div>
				<p class="mt-2 text-2xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(revenue?.total ?? 0)}</p>
				<p class="mt-1 text-xs text-[var(--color-neutral-500)]">{revenue?.by_client?.length ?? 0} paying clients</p>
			</div>

			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5">
				<div class="flex items-center justify-between">
					<span class="text-sm font-medium text-[var(--color-neutral-500)]">Outstanding</span>
					<div class="rounded-[var(--radius-md)] bg-yellow-50 p-2">
						<Icon icon="ph:invoice-bold" width={18} class="text-yellow-600" />
					</div>
				</div>
				<p class="mt-2 text-2xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(outstanding?.total ?? 0)}</p>
				<p class="mt-1 text-xs text-[var(--color-neutral-500)]">{formatCurrency(outstanding?.aging?.['90_plus'] ?? 0)} overdue 90+</p>
			</div>

			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5">
				<div class="flex items-center justify-between">
					<span class="text-sm font-medium text-[var(--color-neutral-500)]">Billable Hours</span>
					<div class="rounded-[var(--radius-md)] bg-green-50 p-2">
						<Icon icon="ph:clock-bold" width={18} class="text-green-600" />
					</div>
				</div>
				<p class="mt-2 text-2xl font-bold text-[var(--color-neutral-900)]">{(utilization?.billable_hours ?? 0).toFixed(1)}h</p>
				<p class="mt-1 text-xs text-[var(--color-neutral-500)]">{(utilization?.rate ?? 0).toFixed(0)}% utilization this week</p>
			</div>

			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-5">
				<div class="flex items-center justify-between">
					<span class="text-sm font-medium text-[var(--color-neutral-500)]">Effective Rate</span>
					<div class="rounded-[var(--radius-md)] bg-blue-50 p-2">
						<Icon icon="ph:chart-line-up-bold" width={18} class="text-blue-600" />
					</div>
				</div>
				<p class="mt-2 text-2xl font-bold text-[var(--color-neutral-900)]">{formatCurrency(utilization?.effective_hourly_rate ?? 0)}/hr</p>
				<p class="mt-1 text-xs text-[var(--color-neutral-500)]">{(utilization?.total_hours ?? 0).toFixed(1)}h total this week</p>
			</div>
		</div>
	{/if}

	<!-- Revenue by client + Forecast -->
	<div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Revenue by client -->
		<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Revenue by Client</h2>
			{#if !revenue?.by_client?.length}
				<p class="mt-4 text-sm text-[var(--color-neutral-400)]">No revenue data yet.</p>
			{:else}
				<div class="mt-4 space-y-3">
					{#each revenue.by_client as client}
						{@const pct = revenue.total > 0 ? (client.amount / revenue.total) * 100 : 0}
						<div>
							<div class="flex items-center justify-between text-sm">
								<span class="font-medium text-[var(--color-neutral-700)]">{client.name}</span>
								<span class="text-[var(--color-neutral-900)]">{formatCurrency(client.amount)}</span>
							</div>
							<div class="mt-1 h-2 w-full rounded-full bg-[var(--color-neutral-100)]">
								<div
									class="h-2 rounded-full bg-[var(--color-primary-500)]"
									style="width: {pct}%"
								></div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Cash flow forecast -->
		<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Cash Flow Forecast</h2>
			{#if forecast}
				<div class="mt-4 space-y-4">
					{#each [
						{ label: 'Next 30 days', value: forecast.next_30_days },
						{ label: 'Next 60 days', value: forecast.next_60_days },
						{ label: 'Next 90 days', value: forecast.next_90_days },
						{ label: 'Recurring monthly', value: forecast.recurring_monthly }
					] as item}
						<div class="flex items-center justify-between">
							<span class="text-sm text-[var(--color-neutral-500)]">{item.label}</span>
							<span class="text-sm font-semibold text-[var(--color-neutral-900)]">{formatCurrency(item.value)}</span>
						</div>
					{/each}
				</div>
			{:else}
				<p class="mt-4 text-sm text-[var(--color-neutral-400)]">No forecast data yet.</p>
			{/if}
		</div>
	</div>

	<!-- Outstanding aging -->
	{#if outstanding && outstanding.total > 0}
		<div class="mt-6 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Outstanding Receivables Aging</h2>
			<div class="mt-4 grid grid-cols-5 gap-4">
				{#each [
					{ label: 'Current', value: outstanding.aging.current, color: 'bg-green-500' },
					{ label: '1-30 days', value: outstanding.aging['1_30'], color: 'bg-yellow-500' },
					{ label: '31-60 days', value: outstanding.aging['31_60'], color: 'bg-orange-500' },
					{ label: '61-90 days', value: outstanding.aging['61_90'], color: 'bg-red-400' },
					{ label: '90+ days', value: outstanding.aging['90_plus'], color: 'bg-red-600' }
				] as bucket}
					{@const pct = outstanding.total > 0 ? (bucket.value / outstanding.total) * 100 : 0}
					<div class="text-center">
						<div class="mx-auto h-2 w-full rounded-full bg-[var(--color-neutral-100)]">
							<div class="h-2 rounded-full {bucket.color}" style="width: {pct}%"></div>
						</div>
						<p class="mt-2 text-lg font-bold text-[var(--color-neutral-900)]">{formatCurrency(bucket.value)}</p>
						<p class="text-xs text-[var(--color-neutral-500)]">{bucket.label}</p>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- Revenue trend -->
	{#if revenue?.by_period?.length}
		{@const maxAmount = Math.max(...revenue.by_period.map((p) => p.amount), 1)}
		<div class="mt-6 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white p-6">
			<h2 class="text-base font-semibold text-[var(--color-neutral-900)]">Revenue Trend</h2>
			<div class="mt-4 flex items-end gap-1" style="height: 120px">
				{#each revenue.by_period as period}
					{@const height = (period.amount / maxAmount) * 100}
					<div class="group relative flex-1" title="{period.date}: {formatCurrency(period.amount)}">
						<div
							class="w-full rounded-t bg-[var(--color-primary-500)] transition-colors hover:bg-[var(--color-primary-600)]"
							style="height: {height}%"
						></div>
					</div>
				{/each}
			</div>
			<div class="mt-2 flex justify-between text-[10px] text-[var(--color-neutral-400)]">
				{#if revenue.by_period.length > 0}
					<span>{revenue.by_period[0].date.split(' ')[0]}</span>
					<span>{revenue.by_period[revenue.by_period.length - 1].date.split(' ')[0]}</span>
				{/if}
			</div>
		</div>
	{/if}
</div>
