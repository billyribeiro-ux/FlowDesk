<script lang="ts">
	import Icon from '@iconify/svelte';

	interface Props {
		activeTab: string;
	}

	let { activeTab }: Props = $props();
</script>

{#if activeTab === 'portal'}
	<!-- Client Portal Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white" style="font-size: 10px; line-height: 1.4;">
		<div class="flex items-center justify-between border-b border-slate-200 px-4 py-2.5" style="background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);">
			<div class="flex items-center gap-2">
				<div class="h-5 w-5 rounded bg-white/20 flex items-center justify-center"><Icon icon="ph:squares-four-fill" width={10} class="text-white" /></div>
				<span class="font-semibold text-white" style="font-size: 11px;">Acme Design Studio</span>
			</div>
			<div class="flex items-center gap-2"><div class="h-5 w-5 rounded-full bg-white/30"></div><span class="text-white/80">Sarah Chen</span></div>
		</div>
		<div class="p-4">
			<p class="font-semibold text-slate-900" style="font-size: 13px;">Welcome, Sarah</p>
			<p class="text-slate-500 mt-0.5">Here's your project overview.</p>
			<div class="mt-3 grid grid-cols-3 gap-2">
				{#each [
					{ label: 'Active Projects', value: '3', color: 'text-indigo-600' },
					{ label: 'Pending Invoices', value: '$4,200', color: 'text-amber-600' },
					{ label: 'Unread Messages', value: '5', color: 'text-blue-600' }
				] as s}
					<div class="rounded-md border border-slate-200 p-2.5 text-center">
						<p class="text-slate-500">{s.label}</p>
						<p class="mt-1 font-bold {s.color}" style="font-size: 14px;">{s.value}</p>
					</div>
				{/each}
			</div>
			<div class="mt-3 space-y-2">
				{#each [
					{ name: 'Brand Redesign', status: 'Active', pct: 72, color: 'bg-indigo-500' },
					{ name: 'Website Revamp', status: 'Review', pct: 95, color: 'bg-amber-500' },
					{ name: 'Social Media Kit', status: 'Active', pct: 35, color: 'bg-indigo-500' }
				] as p}
					<div class="rounded-md border border-slate-200 p-2.5">
						<div class="flex items-center justify-between"><span class="font-medium text-slate-900">{p.name}</span><span class="rounded-full px-1.5 py-0.5 text-white {p.color}" style="font-size: 8px;">{p.status}</span></div>
						<div class="mt-1.5 h-1 w-full rounded-full bg-slate-100"><div class="h-1 rounded-full {p.color}" style="width: {p.pct}%"></div></div>
					</div>
				{/each}
			</div>
		</div>
	</div>

{:else if activeTab === 'projects'}
	<!-- Kanban Board Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-slate-50 p-3" style="font-size: 10px; line-height: 1.4;">
		<div class="flex gap-2.5 overflow-hidden">
			{#each [
				{ title: 'To Do', color: 'bg-slate-400', cards: [
					{ name: 'Design system audit', tag: 'Design', priority: 'high' },
					{ name: 'Competitor analysis', tag: 'Research', priority: 'medium' }
				]},
				{ title: 'In Progress', color: 'bg-indigo-500', cards: [
					{ name: 'Homepage wireframes', tag: 'Design', priority: 'high' },
					{ name: 'Brand color palette', tag: 'Branding', priority: 'medium' },
					{ name: 'Icon set selection', tag: 'Design', priority: 'low' }
				]},
				{ title: 'Review', color: 'bg-amber-500', cards: [
					{ name: 'Logo concepts v2', tag: 'Branding', priority: 'high' }
				]},
				{ title: 'Done', color: 'bg-green-500', cards: [
					{ name: 'Client brief review', tag: 'Planning', priority: 'medium' },
					{ name: 'Mood board', tag: 'Design', priority: 'low' }
				]}
			] as col}
				<div class="flex-1 min-w-0">
					<div class="flex items-center gap-1.5 mb-2">
						<div class="h-2 w-2 rounded-full {col.color}"></div>
						<span class="font-semibold text-slate-700">{col.title}</span>
						<span class="text-slate-400 ml-auto">{col.cards.length}</span>
					</div>
					<div class="space-y-1.5">
						{#each col.cards as card}
							<div class="rounded-md border border-slate-200 bg-white p-2">
								<p class="font-medium text-slate-900">{card.name}</p>
								<div class="mt-1 flex items-center justify-between">
									<span class="rounded bg-slate-100 px-1 py-0.5 text-slate-500" style="font-size: 8px;">{card.tag}</span>
									<span class="rounded px-1 py-0.5 {card.priority === 'high' ? 'bg-red-50 text-red-600' : card.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'}" style="font-size: 8px;">{card.priority}</span>
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>

{:else if activeTab === 'invoicing'}
	<!-- Invoice Builder Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white" style="font-size: 10px; line-height: 1.4;">
		<div class="border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
			<div><span class="font-semibold text-slate-900" style="font-size: 12px;">INV-2026-007</span><span class="ml-2 rounded-full bg-indigo-100 px-1.5 py-0.5 text-indigo-700" style="font-size: 8px;">Draft</span></div>
			<div class="flex gap-1.5">
				<div class="rounded bg-slate-100 px-2 py-1 text-slate-600">Preview</div>
				<div class="rounded bg-indigo-600 px-2 py-1 text-white">Send Invoice</div>
			</div>
		</div>
		<div class="p-4">
			<div class="grid grid-cols-2 gap-4">
				<div><p class="text-slate-500">Bill To</p><p class="font-medium text-slate-900 mt-0.5">Sarah Chen</p><p class="text-slate-500">sarah@chendesign.co</p></div>
				<div class="text-right"><p class="text-slate-500">Issue Date: Feb 1, 2026</p><p class="text-slate-500">Due Date: Mar 3, 2026</p><p class="text-slate-500">Currency: USD</p></div>
			</div>
			<table class="mt-3 w-full">
				<thead><tr class="border-b border-slate-200 text-left text-slate-500"><th class="pb-1.5">Description</th><th class="pb-1.5 text-right">Qty</th><th class="pb-1.5 text-right">Rate</th><th class="pb-1.5 text-right">Amount</th></tr></thead>
				<tbody class="text-slate-900">
					<tr class="border-b border-slate-100"><td class="py-1.5">Brand Identity Design</td><td class="text-right">1</td><td class="text-right">$4,500</td><td class="text-right font-medium">$4,500</td></tr>
					<tr class="border-b border-slate-100"><td class="py-1.5">Website UI/UX Design (40hrs)</td><td class="text-right">40</td><td class="text-right">$125</td><td class="text-right font-medium">$5,000</td></tr>
					<tr><td class="py-1.5">Social Media Templates (5 sets)</td><td class="text-right">5</td><td class="text-right">$300</td><td class="text-right font-medium">$1,500</td></tr>
				</tbody>
			</table>
			<div class="mt-3 flex justify-end">
				<div class="w-40 space-y-1">
					<div class="flex justify-between text-slate-500"><span>Subtotal</span><span class="text-slate-900">$11,000</span></div>
					<div class="flex justify-between text-slate-500"><span>Tax (8%)</span><span class="text-slate-900">$880</span></div>
					<div class="flex justify-between border-t border-slate-200 pt-1 font-semibold text-slate-900" style="font-size: 12px;"><span>Total</span><span>$11,880</span></div>
				</div>
			</div>
		</div>
	</div>

{:else if activeTab === 'proposals'}
	<!-- Proposal Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white" style="font-size: 10px; line-height: 1.4;">
		<div class="px-4 py-3" style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);">
			<p class="text-indigo-200" style="font-size: 9px;">PROPOSAL</p>
			<p class="font-bold text-white mt-0.5" style="font-size: 14px;">Brand Redesign & Website</p>
			<p class="text-indigo-300 mt-0.5">Prepared for Sarah Chen · Acme Design Studio</p>
		</div>
		<div class="p-4">
			<p class="font-semibold text-slate-900" style="font-size: 11px;">Choose Your Package</p>
			<div class="mt-2 grid grid-cols-3 gap-2">
				{#each [
					{ name: 'Essential', price: '$4,500', features: ['Logo design', 'Brand guidelines', 'Business cards'], popular: false },
					{ name: 'Professional', price: '$8,500', features: ['Everything in Essential', '5-page website', 'Social media kit'], popular: true },
					{ name: 'Premium', price: '$15,000', features: ['Everything in Professional', 'Brand strategy', 'Marketing collateral', 'Ongoing support'], popular: false }
				] as pkg}
					<div class="rounded-md border p-2.5 {pkg.popular ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'}">
						{#if pkg.popular}<span class="rounded-full bg-indigo-600 px-1.5 py-0.5 text-white" style="font-size: 7px;">RECOMMENDED</span>{/if}
						<p class="font-semibold text-slate-900 {pkg.popular ? 'mt-1' : ''}">{pkg.name}</p>
						<p class="font-bold text-indigo-600 mt-0.5" style="font-size: 13px;">{pkg.price}</p>
						<div class="mt-1.5 space-y-0.5">
							{#each pkg.features as f}
								<div class="flex items-center gap-1"><Icon icon="ph:check-bold" width={8} class="text-green-500" /><span class="text-slate-600">{f}</span></div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>

{:else if activeTab === 'scheduling'}
	<!-- Booking Page Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white" style="font-size: 10px; line-height: 1.4;">
		<div class="px-4 py-3 border-b border-slate-200 text-center">
			<div class="mx-auto h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center"><Icon icon="ph:calendar-bold" width={14} class="text-indigo-600" /></div>
			<p class="font-semibold text-slate-900 mt-1" style="font-size: 12px;">Book a Discovery Call</p>
			<p class="text-slate-500">30 min · Free · Acme Design Studio</p>
		</div>
		<div class="p-4">
			<div class="grid grid-cols-2 gap-3">
				<div>
					<p class="font-medium text-slate-700 mb-1.5">February 2026</p>
					<div class="grid grid-cols-7 gap-0.5 text-center text-slate-500" style="font-size: 8px;">
						{#each ['Mo','Tu','We','Th','Fr','Sa','Su'] as d}<span class="py-0.5">{d}</span>{/each}
						{#each Array(31) as _, i}
							{@const day = i + 1}
							{@const available = [3,4,5,10,11,12,17,18,19,24,25,26].includes(day)}
							<span class="rounded py-0.5 {available ? 'bg-indigo-50 text-indigo-700 font-medium' : day === 13 ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400'}">{day}</span>
						{/each}
					</div>
				</div>
				<div>
					<p class="font-medium text-slate-700 mb-1.5">Available Times</p>
					<div class="space-y-1">
						{#each ['9:00 AM', '10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM'] as time, i}
							<div class="rounded border px-2 py-1 text-center {i === 2 ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium' : 'border-slate-200 text-slate-600'}">{time}</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>

{:else if activeTab === 'ai'}
	<!-- AI Engine Mockup -->
	<div class="select-none pointer-events-none overflow-hidden rounded-lg bg-white" style="font-size: 10px; line-height: 1.4;">
		<div class="border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
			<div class="h-5 w-5 rounded bg-violet-100 flex items-center justify-center"><Icon icon="ph:sparkle-bold" width={10} class="text-violet-600" /></div>
			<span class="font-semibold text-slate-900" style="font-size: 11px;">AI Proposal Generator</span>
		</div>
		<div class="p-4">
			<div class="rounded-md border border-slate-200 bg-slate-50 p-2.5 mb-3">
				<p class="text-slate-500 italic">"Generate a proposal for a brand identity project for a tech startup. Budget around $8-12K. Include logo, brand guidelines, website design, and social media templates."</p>
			</div>
			<div class="flex items-center gap-1.5 mb-2">
				<div class="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
				<span class="text-green-600 font-medium">Generating proposal...</span>
			</div>
			<div class="rounded-md border border-indigo-200 bg-indigo-50/50 p-3 space-y-2">
				<p class="font-semibold text-slate-900" style="font-size: 11px;">Brand Identity & Digital Presence</p>
				<p class="text-slate-600">A comprehensive brand identity package designed to establish a strong, cohesive visual presence across all touchpoints...</p>
				<div class="grid grid-cols-2 gap-2 mt-2">
					{#each [
						{ phase: 'Discovery & Strategy', duration: '1 week', price: '$2,000' },
						{ phase: 'Logo & Identity', duration: '2 weeks', price: '$3,500' },
						{ phase: 'Website Design', duration: '3 weeks', price: '$4,500' },
						{ phase: 'Social & Collateral', duration: '1 week', price: '$2,000' }
					] as phase}
						<div class="rounded bg-white border border-slate-200 p-2">
							<p class="font-medium text-slate-900">{phase.phase}</p>
							<div class="flex justify-between mt-0.5"><span class="text-slate-500">{phase.duration}</span><span class="font-medium text-indigo-600">{phase.price}</span></div>
						</div>
					{/each}
				</div>
				<div class="flex justify-between border-t border-indigo-200 pt-2 font-semibold text-slate-900"><span>Total Estimate</span><span class="text-indigo-600">$12,000</span></div>
			</div>
		</div>
	</div>
{/if}
