<script lang="ts">
	import Icon from '@iconify/svelte';

	const stats = [
		{ label: 'Total Revenue', value: '$48,250', icon: 'ph:currency-dollar-bold', iconBg: 'bg-indigo-50', iconColor: 'text-indigo-600', sub: '12 paying clients' },
		{ label: 'Outstanding', value: '$8,400', icon: 'ph:invoice-bold', iconBg: 'bg-yellow-50', iconColor: 'text-yellow-600', sub: '$2,100 overdue 90+' },
		{ label: 'Billable Hours', value: '32.5h', icon: 'ph:clock-bold', iconBg: 'bg-green-50', iconColor: 'text-green-600', sub: '81% utilization' },
		{ label: 'Effective Rate', value: '$142/hr', icon: 'ph:chart-line-up-bold', iconBg: 'bg-blue-50', iconColor: 'text-blue-600', sub: '40.2h total this week' }
	];

	const clients = [
		{ name: 'Sarah Chen', amount: 18200, pct: 100 },
		{ name: 'Marcus Rivera', amount: 14800, pct: 81 },
		{ name: 'Priya Patel', amount: 9650, pct: 53 },
		{ name: 'Alex Thompson', amount: 5600, pct: 31 }
	];

	const bars = [18, 24, 32, 28, 42, 38, 52, 48, 62, 58, 72, 85];
</script>

<!-- Mini dashboard mockup rendered as live HTML -->
<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white text-left" style="font-size: 10px; line-height: 1.4;">
	<!-- Fake topbar -->
	<div class="flex items-center justify-between border-b border-slate-200 px-4 py-2">
		<div class="flex items-center gap-2">
			<div class="h-5 w-5 rounded bg-indigo-600 flex items-center justify-center">
				<Icon icon="ph:squares-four-fill" width={10} class="text-white" />
			</div>
			<span class="font-semibold text-slate-900" style="font-size: 11px;">FlowDesk</span>
		</div>
		<div class="flex items-center gap-2">
			<div class="h-5 w-5 rounded-full bg-slate-200"></div>
			<span class="text-slate-600">Demo User</span>
		</div>
	</div>

	<div class="flex">
		<!-- Fake sidebar -->
		<div class="hidden w-36 flex-shrink-0 border-r border-slate-100 bg-slate-50 py-3 sm:block">
			{#each [
				{ icon: 'ph:house-bold', label: 'Dashboard', active: true },
				{ icon: 'ph:users-bold', label: 'Clients', active: false },
				{ icon: 'ph:folder-bold', label: 'Projects', active: false },
				{ icon: 'ph:kanban-bold', label: 'Tasks', active: false },
				{ icon: 'ph:clock-bold', label: 'Time', active: false },
				{ icon: 'ph:invoice-bold', label: 'Invoices', active: false },
				{ icon: 'ph:file-text-bold', label: 'Proposals', active: false }
			] as item}
				<div class="flex items-center gap-2 px-3 py-1.5 {item.active ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-500'}">
					<Icon icon={item.icon} width={12} />
					<span>{item.label}</span>
				</div>
			{/each}
		</div>

		<!-- Main content -->
		<div class="flex-1 p-4">
			<p class="font-semibold text-slate-900" style="font-size: 13px;">Welcome back, Demo User</p>
			<p class="text-slate-500 mt-0.5">Here's what's happening with your business today.</p>

			<!-- Stats -->
			<div class="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
				{#each stats as s}
					<div class="rounded-md border border-slate-200 bg-white p-2.5">
						<div class="flex items-center justify-between">
							<span class="text-slate-500">{s.label}</span>
							<div class="rounded p-1 {s.iconBg}"><Icon icon={s.icon} width={10} class={s.iconColor} /></div>
						</div>
						<p class="mt-1 font-bold text-slate-900" style="font-size: 14px;">{s.value}</p>
						<p class="text-slate-400" style="font-size: 9px;">{s.sub}</p>
					</div>
				{/each}
			</div>

			<!-- Charts row -->
			<div class="mt-3 grid grid-cols-1 gap-2 lg:grid-cols-2">
				<!-- Revenue by client -->
				<div class="rounded-md border border-slate-200 p-3">
					<p class="font-semibold text-slate-900" style="font-size: 11px;">Revenue by Client</p>
					<div class="mt-2 space-y-1.5">
						{#each clients as c}
							<div>
								<div class="flex justify-between"><span class="text-slate-600">{c.name}</span><span class="font-medium text-slate-900">${c.amount.toLocaleString()}</span></div>
								<div class="mt-0.5 h-1 w-full rounded-full bg-slate-100"><div class="h-1 rounded-full bg-indigo-500" style="width: {c.pct}%"></div></div>
							</div>
						{/each}
					</div>
				</div>

				<!-- Revenue trend -->
				<div class="rounded-md border border-slate-200 p-3">
					<p class="font-semibold text-slate-900" style="font-size: 11px;">Revenue Trend</p>
					<div class="mt-2 flex items-end gap-0.5" style="height: 60px;">
						{#each bars as h}
							<div class="flex-1 rounded-t bg-indigo-500 transition-all" style="height: {h}%"></div>
						{/each}
					</div>
					<div class="mt-1 flex justify-between text-slate-400" style="font-size: 8px;">
						<span>Jan</span><span>Dec</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
