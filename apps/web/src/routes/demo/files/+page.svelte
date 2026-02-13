<script lang="ts">
	import { getDemo, demoToastFiles } from '$lib/demo/store.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { formatFileSize, formatRelativeTime } from '$lib/utils/format';
	import Icon from '@iconify/svelte';

	const demo = getDemo();

	const typeIcons: Record<string, string> = {
		'application/pdf': 'ph:file-pdf-bold',
		'application/figma': 'ph:figma-logo-bold',
		'application/docx': 'ph:file-doc-bold',
		'image/png': 'ph:file-image-bold'
	};
</script>

<svelte:head><title>Files — FlowDesk Demo</title></svelte:head>

<div>
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-[var(--color-neutral-900)]">Files</h1>
			<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{demo.files.length} file{demo.files.length !== 1 ? 's' : ''}</p>
		</div>
		<Button variant="primary" icon="ph:upload-bold" onclick={demoToastFiles}>Upload file</Button>
	</div>

	<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each demo.files as file}
			<div class="rounded-[var(--radius-lg)] border border-[var(--color-neutral-200)] bg-white overflow-hidden hover:border-[var(--color-primary-300)] transition-colors">
				<div class="flex h-32 items-center justify-center" style="background-color: {file.thumbnail_color}20">
					<Icon icon={typeIcons[file.type] ?? 'ph:file-bold'} width={48} style="color: {file.thumbnail_color}" />
				</div>
				<div class="p-4">
					<p class="text-sm font-medium text-[var(--color-neutral-900)] truncate">{file.name}</p>
					<div class="mt-1 flex items-center justify-between text-xs text-[var(--color-neutral-500)]">
						<span>{formatFileSize(file.size)}</span>
						<span>{formatRelativeTime(file.created_at)}</span>
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>
