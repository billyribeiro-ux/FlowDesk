<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import '../app.css';
	import Toast from '$lib/components/ui/Toast.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>FlowDesk</title>
</svelte:head>

{@render children()}
<Toast />
