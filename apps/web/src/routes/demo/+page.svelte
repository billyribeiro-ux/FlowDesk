<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		goto('/demo/dashboard', { replaceState: true });
	});
</script>

<div class="flex h-full items-center justify-center">
	<p class="text-sm text-[var(--color-neutral-400)]">Loading demo...</p>
</div>
