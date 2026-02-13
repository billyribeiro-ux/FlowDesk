<script lang="ts">
	import Icon from '@iconify/svelte';
</script>

<div class="fixed top-0 left-0 right-0 z-[60] flex h-10 items-center justify-between bg-[var(--color-primary-600)] px-4 text-white text-sm">
	<div class="flex items-center gap-2">
		<Icon icon="ph:flask-bold" width={16} />
		<span>You're exploring FlowDesk — everything here is a sandbox. Ready to build yours?</span>
	</div>
	<a
		href="/register"
		class="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/30 transition-colors"
	>
		Start Free <Icon icon="ph:arrow-right-bold" width={12} />
	</a>
</div>
