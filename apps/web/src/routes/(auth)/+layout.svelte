<script lang="ts">
	let { children } = $props();
</script>

<div class="flex min-h-screen items-center justify-center bg-[var(--color-neutral-50)] px-4">
	<div class="w-full max-w-md">
		<div class="mb-8 text-center">
			<h1 class="text-2xl font-bold text-[var(--color-primary-600)]">FlowDesk</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">The operating system for independent professionals</p>
		</div>
		{@render children()}
	</div>
</div>
