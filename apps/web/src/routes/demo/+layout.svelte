<script lang="ts">
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import Topbar from '$lib/components/layout/Topbar.svelte';
	import DemoBanner from '$lib/components/demo/DemoBanner.svelte';
	import { initDemo, getDemo } from '$lib/demo/store.svelte';
	import { enableDemoMode } from '$lib/api/client';
	import { demoRequest } from '$lib/demo/api';
	import { setAuth } from '$lib/stores/auth.svelte';
	import { onMount } from 'svelte';

	let { children } = $props();
	let ready = $state(false);

	onMount(() => {
		initDemo();
		const demo = getDemo();

		// Wire demo API adapter
		enableDemoMode(demoRequest);

		// Set auth store so Sidebar/Topbar show demo user info
		setAuth(demo.user, demo.organization);

		ready = true;
	});
</script>

{#if ready}
	<DemoBanner />
	<div class="flex h-screen overflow-hidden pt-10">
		<Sidebar />
		<div class="flex flex-1 flex-col overflow-hidden">
			<Topbar />
			<main class="flex-1 overflow-y-auto bg-[var(--color-neutral-50)] p-4 lg:p-6">
				{@render children()}
			</main>
		</div>
	</div>
{/if}
