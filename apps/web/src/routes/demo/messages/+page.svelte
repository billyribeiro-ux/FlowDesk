<script lang="ts">
	import { getDemo } from '$lib/demo/store.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { demoToastEmail } from '$lib/demo/store.svelte';
	import { formatRelativeTime } from '$lib/utils/format';
	import Icon from '@iconify/svelte';

	const demo = getDemo();

	// Group messages by thread
	const threads = $derived(() => {
		const map = new Map<string, { id: string; name: string; messages: typeof demo.messages }>();
		for (const msg of demo.messages) {
			if (!map.has(msg.thread_id)) {
				map.set(msg.thread_id, { id: msg.thread_id, name: msg.thread_name, messages: [] });
			}
			map.get(msg.thread_id)!.messages.push(msg);
		}
		return Array.from(map.values());
	});

	let activeThread = $state('');
	let newMessage = $state('');

	const activeMessages = $derived(() => {
		if (!activeThread) return [];
		return demo.messages.filter(m => m.thread_id === activeThread).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
	});

	function sendMessage() {
		if (!newMessage.trim() || !activeThread) return;
		const thread = threads().find(t => t.id === activeThread);
		demo.messages.push({
			id: `demo-msg-${Date.now()}`,
			thread_id: activeThread,
			thread_name: thread?.name ?? '',
			sender_name: 'Demo User',
			sender_is_client: false,
			content: newMessage.trim(),
			created_at: new Date().toISOString()
		});
		newMessage = '';
		demoToastEmail();
	}
</script>

<svelte:head><title>Messages — FlowDesk Demo</title></svelte:head>

<div class="flex h-[calc(100vh-8rem)] gap-0 rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden">
	<!-- Thread list -->
	<div class="w-72 flex-shrink-0 border-r border-[var(--color-neutral-200)] overflow-y-auto">
		<div class="p-3 border-b border-[var(--color-neutral-200)]">
			<h2 class="text-sm font-semibold text-[var(--color-neutral-900)]">Messages</h2>
		</div>
		{#each threads() as thread}
			{@const lastMsg = thread.messages[thread.messages.length - 1]}
			<button
				type="button"
				onclick={() => (activeThread = thread.id)}
				class="w-full text-left px-3 py-3 border-b border-[var(--color-neutral-100)] hover:bg-[var(--color-neutral-50)] transition-colors {activeThread === thread.id ? 'bg-[var(--color-primary-50)]' : ''}"
			>
				<p class="text-sm font-medium text-[var(--color-neutral-900)] truncate">{thread.name}</p>
				{#if lastMsg}
					<p class="mt-0.5 text-xs text-[var(--color-neutral-500)] truncate">{lastMsg.content}</p>
					<p class="mt-0.5 text-[10px] text-[var(--color-neutral-400)]">{formatRelativeTime(lastMsg.created_at)}</p>
				{/if}
			</button>
		{/each}
	</div>

	<!-- Message area -->
	<div class="flex flex-1 flex-col">
		{#if !activeThread}
			<div class="flex flex-1 items-center justify-center">
				<div class="text-center">
					<Icon icon="ph:chat-circle-bold" width={48} class="mx-auto text-[var(--color-neutral-300)]" />
					<p class="mt-2 text-sm text-[var(--color-neutral-400)]">Select a conversation to start messaging</p>
				</div>
			</div>
		{:else}
			{@const threadInfo = threads().find(t => t.id === activeThread)}
			<div class="flex items-center gap-3 border-b border-[var(--color-neutral-200)] px-4 py-3">
				<h3 class="text-sm font-semibold text-[var(--color-neutral-900)]">{threadInfo?.name}</h3>
			</div>

			<div class="flex-1 overflow-y-auto p-4 space-y-3">
				{#each activeMessages() as msg}
					<div class="flex {msg.sender_is_client ? '' : 'justify-end'}">
						<div class="max-w-[70%] rounded-[var(--radius-lg)] px-4 py-2.5 {msg.sender_is_client ? 'bg-[var(--color-neutral-100)]' : 'bg-[var(--color-primary-600)] text-white'}">
							<p class="text-xs font-medium {msg.sender_is_client ? 'text-[var(--color-neutral-600)]' : 'text-white/80'}">{msg.sender_name}</p>
							<p class="mt-0.5 text-sm">{msg.content}</p>
							<p class="mt-1 text-[10px] {msg.sender_is_client ? 'text-[var(--color-neutral-400)]' : 'text-white/60'}">{formatRelativeTime(msg.created_at)}</p>
						</div>
					</div>
				{/each}
			</div>

			<div class="border-t border-[var(--color-neutral-200)] p-3">
				<form onsubmit={(e) => { e.preventDefault(); sendMessage(); }} class="flex gap-2">
					<div class="flex-1">
						<Input name="message" placeholder="Type a message..." bind:value={newMessage} />
					</div>
					<Button type="submit" variant="primary" icon="ph:paper-plane-right-bold" disabled={!newMessage.trim()}>Send</Button>
				</form>
			</div>
		{/if}
	</div>
</div>
