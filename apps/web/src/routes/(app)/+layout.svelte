<script lang="ts">
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import Topbar from '$lib/components/layout/Topbar.svelte';

	let { children } = $props();
</script>

<div class="flex h-screen overflow-hidden">
	<Sidebar />
	<div class="flex flex-1 flex-col overflow-hidden">
		<Topbar />
		<main class="flex-1 overflow-y-auto bg-[var(--color-neutral-50)] p-4 lg:p-6">
			{@render children()}
		</main>
	</div>
</div>
