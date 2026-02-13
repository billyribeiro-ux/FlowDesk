<script lang="ts">
	import Icon from '@iconify/svelte';

	const columns = [
		{
			title: 'Product',
			links: [
				{ label: 'Features', href: '#features' },
				{ label: 'Pricing', href: '#pricing' },
				{ label: 'Demo', href: '/demo' },
				{ label: 'Changelog', href: '#' }
			]
		},
		{
			title: 'Company',
			links: [
				{ label: 'About', href: '#' },
				{ label: 'Blog', href: '#' },
				{ label: 'Careers', href: '#' },
				{ label: 'Contact', href: '#' }
			]
		},
		{
			title: 'Resources',
			links: [
				{ label: 'Help Center', href: '#' },
				{ label: 'API Docs', href: '#' },
				{ label: 'Status', href: '#' },
				{ label: 'Security', href: '#' }
			]
		},
		{
			title: 'Legal',
			links: [
				{ label: 'Terms', href: '#' },
				{ label: 'Privacy', href: '#' },
				{ label: 'DPA', href: '#' }
			]
		}
	];

	const socials = [
		{ icon: 'ph:x-logo-bold', href: '#', label: 'X / Twitter' },
		{ icon: 'ph:linkedin-logo-bold', href: '#', label: 'LinkedIn' },
		{ icon: 'ph:github-logo-bold', href: '#', label: 'GitHub' }
	];
</script>

<footer class="border-t border-[var(--color-neutral-200)] bg-[var(--color-neutral-25)]">
	<div class="mx-auto max-w-7xl px-6 py-16 lg:px-8">
		<div class="grid grid-cols-2 gap-8 sm:grid-cols-4">
			{#each columns as col}
				<div>
					<h3 class="text-sm font-semibold text-[var(--color-neutral-900)]">{col.title}</h3>
					<ul class="mt-4 space-y-3">
						{#each col.links as link}
							<li>
								<a href={link.href} class="text-sm text-[var(--color-neutral-500)] transition-colors hover:text-[var(--color-neutral-700)]">{link.label}</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>

		<div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-neutral-200)] pt-8 sm:flex-row">
			<p class="text-sm text-[var(--color-neutral-400)]">© {new Date().getFullYear()} FlowDesk. All rights reserved.</p>
			<div class="flex items-center gap-4">
				{#each socials as social}
					<a href={social.href} aria-label={social.label} class="text-[var(--color-neutral-400)] transition-colors hover:text-[var(--color-neutral-600)]">
						<Icon icon={social.icon} width={20} />
					</a>
				{/each}
			</div>
		</div>
	</div>
</footer>
