<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import Icon from '@iconify/svelte';
	import MarketingNav from '$lib/components/marketing/MarketingNav.svelte';
	import MarketingFooter from '$lib/components/marketing/MarketingFooter.svelte';
	import HeroDashboardMockup from '$lib/components/marketing/HeroDashboardMockup.svelte';
	import FeatureMockups from '$lib/components/marketing/FeatureMockups.svelte';

	/* ── Feature tabs ── */
	let activeFeatureTab = $state('portal');
	const featureTabs = [
		{ id: 'portal', label: 'Client Portal', icon: 'ph:browser-bold' },
		{ id: 'projects', label: 'Projects & Tasks', icon: 'ph:kanban-bold' },
		{ id: 'invoicing', label: 'Invoicing', icon: 'ph:invoice-bold' },
		{ id: 'proposals', label: 'Proposals', icon: 'ph:file-text-bold' },
		{ id: 'scheduling', label: 'Scheduling', icon: 'ph:calendar-bold' },
		{ id: 'ai', label: 'AI Engine', icon: 'ph:sparkle-bold' }
	];
	const currentFeatureTab = $derived(featureTabs.find(t => t.id === activeFeatureTab));
	const featureBullets: Record<string, string[]> = {
		portal: ['Custom domain & branding', 'Magic link login — no passwords', 'Real-time messaging & file sharing'],
		projects: ['Kanban, list, calendar & Gantt views', 'Time tracking with one click', 'Milestone-triggered invoicing'],
		invoicing: ['Professional branded invoices', 'Stripe payments — cards, ACH, Apple Pay', 'Automated payment reminders'],
		proposals: ['Interactive pricing tables', 'Legally binding e-signatures', 'Auto-create project on signature'],
		scheduling: ['Branded booking pages', 'Google Calendar sync', 'Paid consultation bookings'],
		ai: ['AI-generated proposals & contracts', 'Smart reply suggestions', 'Revenue forecasting & health scoring']
	};

	/* ── Pricing ── */
	let yearly = $state(false);
	const plans = [
		{ name: 'Free', price: 0, yearlyPrice: 0, desc: 'For getting started', badge: '', cta: 'Start Free', href: '/register', features: ['2 clients', '3 projects', '500MB storage', '5 invoices/mo', '10 AI credits/mo'] },
		{ name: 'Solo', price: 19, yearlyPrice: 15.83, desc: 'For solo freelancers', badge: 'Most Popular', cta: 'Start 14-Day Trial', href: '/register', features: ['20 clients', 'Unlimited projects', '10GB storage', 'Unlimited invoices', 'Custom domain', 'E-signatures', '100 AI credits/mo'] },
		{ name: 'Team', price: 49, yearlyPrice: 40.83, desc: 'For small teams', badge: '', cta: 'Start 14-Day Trial', href: '/register', features: ['100 clients', '5 team members', '50GB storage', 'Unlimited everything', 'API access', 'Priority support', '500 AI credits/mo'] },
		{ name: 'Agency', price: 99, yearlyPrice: 82.50, desc: 'For agencies at scale', badge: 'Best Value', cta: 'Start 14-Day Trial', href: '/register', features: ['Unlimited clients', '20 team members', '200GB storage', 'White label', '0% platform fee', 'Custom CSS', 'Unlimited AI'] }
	];

	/* ── Testimonials ── */
	const testimonials = [
		{ name: 'Sarah Chen', role: 'Graphic Designer', quote: 'My clients used to get confused by all the different links and logins. Now they have one portal that looks like mine. FlowDesk paid for itself in the first week.' },
		{ name: 'Marcus Rivera', role: 'Agency Owner', quote: 'We replaced FreshBooks, Calendly, DocuSign, and Dropbox. Our onboarding went from chaotic to seamless overnight.' },
		{ name: 'Priya Patel', role: 'Brand Strategist', quote: 'The AI proposal generator alone saves me 3 hours per project. And clients love the branded experience.' }
	];

	/* ── Replaced tools marquee ── */
	const replacedTools = ['HoneyBook', 'Dubsado', 'FreshBooks', 'Calendly', 'DocuSign', 'Dropbox', 'Notion', 'PayPal'];

	/* ── Chaos logos (before FlowDesk) ── */
	const chaosApps = [
		{ name: 'Google Drive', icon: 'ph:google-drive-logo-bold', x: 8, y: 12, rot: -12 },
		{ name: 'PayPal', icon: 'ph:paypal-logo-bold', x: 72, y: 8, rot: 8 },
		{ name: 'Notion', icon: 'ph:notebook-bold', x: 38, y: 5, rot: -5 },
		{ name: 'Calendly', icon: 'ph:calendar-check-bold', x: 15, y: 58, rot: 15 },
		{ name: 'DocuSign', icon: 'ph:signature-bold', x: 65, y: 55, rot: -8 },
		{ name: 'Slack', icon: 'ph:slack-logo-bold', x: 42, y: 62, rot: 10 },
		{ name: 'FreshBooks', icon: 'ph:receipt-bold', x: 80, y: 35, rot: -15 }
	];

	/* ── GSAP + Lenis ── */
	onMount(async () => {
		if (!browser) return;

		const gsapModule = await import('gsap');
		const gsap = gsapModule.default || gsapModule;
		const { ScrollTrigger } = await import('gsap/ScrollTrigger');
		gsap.registerPlugin(ScrollTrigger);

		const LenisModule = await import('lenis');
		const Lenis = LenisModule.default || LenisModule;
		const lenis = new Lenis({ duration: 1.2, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
		lenis.on('scroll', ScrollTrigger.update);
		gsap.ticker.add((time: number) => lenis.raf(time * 1000));
		gsap.ticker.lagSmoothing(0);

		const ctx = gsap.context(() => {
			/* ── Nav bg on scroll ── */
			gsap.to('[data-nav]', {
				scrollTrigger: { trigger: '[data-hero]', start: 'bottom top', toggleActions: 'play none none reverse' },
				backgroundColor: 'rgba(255,255,255,1)',
				duration: 0.3
			});

			/* ── Hero section ── */
			const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
			heroTl
				.from('[data-hero-badge]', { opacity: 0, y: 20, duration: 0.6 })
				.from('[data-hero-h1]', { opacity: 0, y: 30, duration: 0.7 }, '-=0.3')
				.from('[data-hero-sub]', { opacity: 0, y: 20, duration: 0.6 }, '-=0.4')
				.from('[data-hero-ctas]', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3')
				.from('[data-hero-note]', { opacity: 0, duration: 0.5 }, '-=0.2')
				.from('[data-hero-mockup]', { opacity: 0, y: 60, duration: 1, ease: 'power2.out' }, '-=0.6');

			/* Floating mockup animation */
			gsap.to('[data-hero-mockup]', {
				y: -8, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1
			});

			/* ── Pain point section ── */
			gsap.from('[data-pain-headline]', {
				scrollTrigger: { trigger: '[data-pain]', start: 'top 80%' },
				opacity: 0, y: 30, duration: 0.7
			});
			gsap.from('[data-chaos]', {
				scrollTrigger: { trigger: '[data-pain]', start: 'top 75%' },
				opacity: 0, scale: 0.8, duration: 0.8, ease: 'back.out(1.4)'
			});
			gsap.from('[data-solution]', {
				scrollTrigger: { trigger: '[data-pain]', start: 'top 65%' },
				opacity: 0, x: 40, duration: 0.8
			});

			/* Stat counters */
			document.querySelectorAll('[data-count]').forEach((el) => {
				const target = parseFloat(el.getAttribute('data-count') || '0');
				const obj = { val: 0 };
				gsap.to(obj, {
					val: target,
					duration: 1.5,
					ease: 'power2.out',
					scrollTrigger: { trigger: el, start: 'top 85%' },
					onUpdate: () => {
						const prefix = el.getAttribute('data-prefix') || '';
						const suffix = el.getAttribute('data-suffix') || '';
						(el as HTMLElement).textContent = prefix + Math.round(obj.val).toString() + suffix;
					}
				});
			});

			/* ── Feature showcase ── */
			gsap.from('[data-features-heading]', {
				scrollTrigger: { trigger: '#features', start: 'top 80%' },
				opacity: 0, y: 30, duration: 0.7
			});

			/* ── Testimonials ── */
			gsap.utils.toArray('[data-testimonial]').forEach((el, i) => {
				gsap.from(el as Element, {
					scrollTrigger: { trigger: el as Element, start: 'top 85%' },
					opacity: 0, y: 30, duration: 0.6, delay: i * 0.15
				});
			});

			/* ── Pricing ── */
			gsap.from('[data-pricing-heading]', {
				scrollTrigger: { trigger: '#pricing', start: 'top 80%' },
				opacity: 0, y: 30, duration: 0.7
			});
			gsap.utils.toArray('[data-pricing-card]').forEach((el, i) => {
				gsap.from(el as Element, {
					scrollTrigger: { trigger: el as Element, start: 'top 90%' },
					opacity: 0, y: 40, duration: 0.6, delay: i * 0.1
				});
			});

			/* ── Final CTA ── */
			gsap.from('[data-final-cta] > *', {
				scrollTrigger: { trigger: '[data-final-cta]', start: 'top 80%' },
				opacity: 0, y: 30, duration: 0.7, stagger: 0.12
			});
		});

		return () => {
			ctx.revert();
			lenis.destroy();
		};
	});
</script>

<svelte:head>
	<title>FlowDesk — The Operating System for Independent Professionals</title>
	<meta name="description" content="One branded portal replaces the 7 tools you're juggling. Proposals, contracts, invoices, messaging, files, scheduling — all under your brand, powered by AI." />
	<meta property="og:title" content="FlowDesk — The Operating System for Independent Professionals" />
	<meta property="og:description" content="One branded portal replaces the 7 tools you're juggling. Proposals, contracts, invoices, messaging, files, scheduling — all under your brand, powered by AI." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://flowdesk.io" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="FlowDesk — The Operating System for Independent Professionals" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
	{@html `<script type="application/ld+json">${JSON.stringify({
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		"name": "FlowDesk",
		"applicationCategory": "BusinessApplication",
		"operatingSystem": "Web",
		"description": "The operating system for independent professionals. One branded portal replaces the 7 tools you juggle.",
		"offers": [
			{ "@type": "Offer", "price": "0", "priceCurrency": "USD", "name": "Free" },
			{ "@type": "Offer", "price": "19", "priceCurrency": "USD", "name": "Solo" },
			{ "@type": "Offer", "price": "49", "priceCurrency": "USD", "name": "Team" },
			{ "@type": "Offer", "price": "99", "priceCurrency": "USD", "name": "Agency" }
		]
	})}</script>`}
</svelte:head>

<MarketingNav />

<div class="bg-white">

<!-- ═══════════════════════════════════════════════════════════════
     SECTION 1: HERO
     ═══════════════════════════════════════════════════════════════ -->
<section data-hero class="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-44 lg:pb-36">
	<!-- Subtle gradient bg -->
	<div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--color-brand-50)]/60 via-white to-white"></div>
	<!-- Grid pattern -->
	<div class="pointer-events-none absolute inset-0 opacity-[0.03]" style="background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><rect width=%2260%22 height=%2260%22 fill=%22none%22 stroke=%22%23000%22 stroke-width=%220.5%22/></svg>');"></div>

	<div class="relative mx-auto max-w-7xl px-6 lg:px-8">
		<div class="mx-auto max-w-3xl text-center">
			<div data-hero-badge class="inline-flex items-center gap-2 rounded-full border border-[var(--color-brand-200)] bg-[var(--color-brand-50)] px-4 py-1.5 text-sm font-medium text-[var(--color-brand-700)]">
				<Icon icon="ph:sparkle-bold" width={14} />
				No signup required — try it instantly
			</div>

			<h1 data-hero-h1 class="mt-6 font-display text-4xl font-extrabold tracking-tight text-[var(--color-neutral-950)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
				The operating system for<br />
				<span class="bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-400)] bg-clip-text text-transparent">independent professionals.</span>
			</h1>

			<p data-hero-sub class="mt-6 text-lg leading-relaxed text-[var(--color-neutral-500)] sm:text-xl">
				One branded portal replaces the 7 tools you're juggling. Proposals, contracts, invoices, messaging, files, scheduling — all under your brand, powered by AI.
			</p>

			<div data-hero-ctas class="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
				<a href="/demo" class="group inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[var(--color-brand-600)]/25 transition-all hover:bg-[var(--color-brand-700)] hover:shadow-xl hover:shadow-[var(--color-brand-600)]/30">
					Try FlowDesk Free
					<Icon icon="ph:arrow-right-bold" width={18} class="transition-transform group-hover:translate-x-0.5" />
				</a>
				<a href="#pricing" class="inline-flex items-center gap-2 rounded-xl border border-[var(--color-neutral-300)] bg-white px-7 py-3.5 text-base font-medium text-[var(--color-neutral-700)] transition-colors hover:bg-[var(--color-neutral-50)]">
					See Pricing
				</a>
			</div>

			<p data-hero-note class="mt-4 text-sm text-[var(--color-neutral-400)]">No credit card required · Free forever for up to 2 clients</p>
		</div>

		<!-- Browser mockup -->
		<div data-hero-mockup class="mx-auto mt-16 max-w-5xl" style="perspective: 1200px;">
			<div class="rounded-xl border border-[var(--color-neutral-200)] bg-white shadow-2xl shadow-[var(--color-neutral-900)]/10" style="transform: rotateX(2deg) rotateY(0deg);">
				<!-- Browser chrome -->
				<div class="flex items-center gap-2 border-b border-[var(--color-neutral-200)] bg-[var(--color-neutral-50)] px-4 py-2.5 rounded-t-xl">
					<div class="flex gap-1.5">
						<div class="h-3 w-3 rounded-full bg-red-400"></div>
						<div class="h-3 w-3 rounded-full bg-yellow-400"></div>
						<div class="h-3 w-3 rounded-full bg-green-400"></div>
					</div>
					<div class="mx-auto flex items-center gap-2 rounded-md bg-white border border-[var(--color-neutral-200)] px-3 py-1 text-xs text-[var(--color-neutral-400)]">
						<Icon icon="ph:lock-simple-bold" width={10} />
						app.flowdesk.io/dashboard
					</div>
				</div>
				<!-- Dashboard content -->
				<HeroDashboardMockup />
			</div>
			<!-- Glow underneath -->
			<div class="mx-auto -mt-4 h-8 w-3/4 rounded-full bg-[var(--color-brand-500)]/10 blur-2xl"></div>
		</div>
	</div>
</section>


<!-- ═══════════════════════════════════════════════════════════════
     SECTION 2: PAIN POINT → SOLUTION
     ═══════════════════════════════════════════════════════════════ -->
<section data-pain class="py-20 sm:py-28 bg-[var(--color-neutral-25)]">
	<div class="mx-auto max-w-7xl px-6 lg:px-8">
		<div class="mx-auto max-w-2xl text-center" data-pain-headline>
			<h2 class="font-display text-3xl font-bold tracking-tight text-[var(--color-neutral-950)] sm:text-4xl">
				Stop duct-taping 7 tools together.
			</h2>
			<p class="mt-4 text-lg text-[var(--color-neutral-500)]">
				Your clients see the chaos. A Google Drive link here, a PayPal request there, a Calendly booking page that doesn't match your brand. FlowDesk gives them one professional portal — and gives you your time back.
			</p>
		</div>

		<div class="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 items-center">
			<!-- Before: Chaos -->
			<div data-chaos class="relative mx-auto h-72 w-full max-w-md sm:h-80">
				<p class="absolute -top-8 left-0 text-sm font-semibold text-red-500 uppercase tracking-wider">Before FlowDesk</p>
				<div class="absolute inset-0 rounded-2xl border-2 border-dashed border-red-200 bg-red-50/50"></div>
				<!-- Scattered app icons -->
				{#each chaosApps as app}
					<div
						class="absolute flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--color-neutral-200)] bg-white shadow-md"
						style="left: {app.x}%; top: {app.y}%; transform: rotate({app.rot}deg);"
					>
						<Icon icon={app.icon} width={24} class="text-[var(--color-neutral-500)]" />
					</div>
				{/each}
				<!-- Red connection lines (SVG) -->
				<svg class="absolute inset-0 h-full w-full" style="z-index: 0;">
					<line x1="22%" y1="25%" x2="52%" y2="18%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
					<line x1="52%" y1="18%" x2="86%" y2="21%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
					<line x1="29%" y1="71%" x2="56%" y2="75%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
					<line x1="56%" y1="75%" x2="79%" y2="68%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
					<line x1="22%" y1="25%" x2="29%" y2="71%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
					<line x1="86%" y1="21%" x2="94%" y2="48%" stroke="#fca5a5" stroke-width="1" stroke-dasharray="4 4" />
				</svg>
			</div>

			<!-- After: FlowDesk -->
			<div data-solution class="relative">
				<p class="text-sm font-semibold text-[var(--color-brand-600)] uppercase tracking-wider mb-4">With FlowDesk</p>
				<div class="rounded-xl border border-[var(--color-brand-200)] bg-white shadow-lg overflow-hidden">
					<div class="flex items-center gap-2 border-b border-[var(--color-neutral-100)] bg-[var(--color-neutral-50)] px-3 py-2 rounded-t-xl">
						<div class="flex gap-1"><div class="h-2 w-2 rounded-full bg-red-300"></div><div class="h-2 w-2 rounded-full bg-yellow-300"></div><div class="h-2 w-2 rounded-full bg-green-300"></div></div>
						<span class="mx-auto text-[10px] text-[var(--color-neutral-400)]">portal.yourbrand.com</span>
					</div>
					<div class="p-4" style="font-size: 10px;">
						<div class="flex items-center gap-3 border-b border-slate-100 pb-3">
							<div class="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center"><Icon icon="ph:squares-four-fill" width={14} class="text-white" /></div>
							<div><p class="font-semibold text-slate-900" style="font-size: 12px;">Your Brand Studio</p><p class="text-slate-500">Client Portal</p></div>
						</div>
						<div class="mt-3 grid grid-cols-3 gap-2">
							{#each [
								{ icon: 'ph:folder-bold', label: 'Projects', count: '4' },
								{ icon: 'ph:invoice-bold', label: 'Invoices', count: '2' },
								{ icon: 'ph:chat-circle-bold', label: 'Messages', count: '3' }
							] as item}
								<div class="rounded-md border border-slate-200 p-2 text-center">
									<Icon icon={item.icon} width={16} class="mx-auto text-indigo-500" />
									<p class="mt-1 text-slate-600">{item.label}</p>
									<p class="font-bold text-slate-900">{item.count}</p>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Stat bar -->
		<div class="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
			{#each [
				{ value: 8, prefix: '', suffix: ' hrs/week', label: 'saved on admin' },
				{ value: 110, prefix: '$', suffix: '+/mo', label: 'in tools replaced' },
				{ value: 30, prefix: '', suffix: '%', label: 'faster client payments' }
			] as stat}
				<div class="text-center">
					<p class="font-display text-4xl font-bold text-[var(--color-brand-600)]">
						<span data-count={stat.value} data-prefix={stat.prefix} data-suffix={stat.suffix}>{stat.prefix}0{stat.suffix}</span>
					</p>
					<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{stat.label}</p>
				</div>
			{/each}
		</div>
	</div>
</section>


<!-- ═══════════════════════════════════════════════════════════════
     SECTION 3: FEATURE SHOWCASE
     ═══════════════════════════════════════════════════════════════ -->
<section id="features" class="py-20 sm:py-28">
	<div class="mx-auto max-w-7xl px-6 lg:px-8">
		<div class="mx-auto max-w-2xl text-center" data-features-heading>
			<p class="text-sm font-semibold uppercase tracking-wider text-[var(--color-brand-600)]">Everything you need</p>
			<h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--color-neutral-950)] sm:text-4xl">
				Six powerful modules. One seamless platform.
			</h2>
			<p class="mt-4 text-lg text-[var(--color-neutral-500)]">
				Every tool a freelancer or agency needs — designed to work together, not duct-taped.
			</p>
		</div>

		<!-- Tab bar -->
		<div class="mt-12 flex justify-center">
			<div class="inline-flex flex-wrap justify-center gap-1 rounded-xl bg-[var(--color-neutral-100)] p-1">
				{#each featureTabs as tab}
					<button
						type="button"
						onclick={() => (activeFeatureTab = tab.id)}
						class="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all {activeFeatureTab === tab.id ? 'bg-white text-[var(--color-brand-700)] shadow-sm' : 'text-[var(--color-neutral-500)] hover:text-[var(--color-neutral-700)]'}"
					>
						<Icon icon={tab.icon} width={16} />
						<span class="hidden sm:inline">{tab.label}</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Feature content -->
		<div class="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-12 items-start">
			<!-- Bullets -->
			<div class="lg:col-span-2 flex flex-col justify-center">
				<div class="flex items-center gap-3 mb-6">
					<div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-brand-50)]">
						<Icon icon={currentFeatureTab?.icon ?? ''} width={24} class="text-[var(--color-brand-600)]" />
					</div>
					<h3 class="font-display text-xl font-bold text-[var(--color-neutral-900)]">{currentFeatureTab?.label}</h3>
				</div>
				<ul class="space-y-4">
					{#each featureBullets[activeFeatureTab] ?? [] as bullet}
						<li class="flex items-start gap-3">
							<div class="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-100)]">
								<Icon icon="ph:check-bold" width={12} class="text-[var(--color-brand-700)]" />
							</div>
							<span class="text-base text-[var(--color-neutral-600)]">{bullet}</span>
						</li>
					{/each}
				</ul>
				<a href="/demo" class="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)] transition-colors">
					Try it in the demo
					<Icon icon="ph:arrow-right-bold" width={14} />
				</a>
			</div>

			<!-- Mockup -->
			<div class="lg:col-span-3">
				<div class="rounded-xl border border-[var(--color-neutral-200)] bg-white shadow-lg overflow-hidden">
					<div class="flex items-center gap-2 border-b border-[var(--color-neutral-100)] bg-[var(--color-neutral-50)] px-3 py-2">
						<div class="flex gap-1"><div class="h-2 w-2 rounded-full bg-red-300"></div><div class="h-2 w-2 rounded-full bg-yellow-300"></div><div class="h-2 w-2 rounded-full bg-green-300"></div></div>
					</div>
					{#key activeFeatureTab}
						<div class="animate-fadeIn">
							<FeatureMockups {activeFeatureTab} />
						</div>
					{/key}
				</div>
			</div>
		</div>
	</div>
</section>


<!-- ═══════════════════════════════════════════════════════════════
     SECTION 4: SOCIAL PROOF
     ═══════════════════════════════════════════════════════════════ -->
<section class="py-20 sm:py-28 bg-[var(--color-neutral-25)]">
	<div class="mx-auto max-w-7xl px-6 lg:px-8">
		<div class="mx-auto max-w-2xl text-center">
			<h2 class="font-display text-3xl font-bold tracking-tight text-[var(--color-neutral-950)] sm:text-4xl">
				Built for professionals who refuse<br class="hidden sm:block" /> to look unprofessional.
			</h2>
		</div>

		<div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
			{#each testimonials as t, i}
				<div data-testimonial class="rounded-2xl border border-[var(--color-neutral-200)] bg-white p-6 shadow-sm">
					<div class="flex gap-1 mb-4">
						{#each Array(5) as _}<Icon icon="ph:star-fill" width={14} class="text-amber-400" />{/each}
					</div>
					<p class="text-[var(--color-neutral-600)] leading-relaxed">"{t.quote}"</p>
					<div class="mt-6 flex items-center gap-3">
						<div class="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-brand-100)] font-semibold text-[var(--color-brand-700)] text-sm">
							{t.name.split(' ').map(n => n[0]).join('')}
						</div>
						<div>
							<p class="text-sm font-semibold text-[var(--color-neutral-900)]">{t.name}</p>
							<p class="text-xs text-[var(--color-neutral-500)]">{t.role}</p>
						</div>
					</div>
				</div>
			{/each}
		</div>

		<!-- Replaces marquee -->
		<div class="mt-16">
			<p class="text-center text-sm font-medium text-[var(--color-neutral-400)] uppercase tracking-wider mb-6">Replaces</p>
			<div class="relative overflow-hidden">
				<div class="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-r from-[var(--color-neutral-25)] to-transparent"></div>
				<div class="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-l from-[var(--color-neutral-25)] to-transparent"></div>
				<div class="flex animate-marquee gap-12">
					{#each [...replacedTools, ...replacedTools] as tool}
						<span class="flex-shrink-0 text-lg font-medium text-[var(--color-neutral-300)] whitespace-nowrap">{tool}</span>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>


<!-- ═══════════════════════════════════════════════════════════════
     SECTION 5: PRICING
     ═══════════════════════════════════════════════════════════════ -->
<section id="pricing" class="py-20 sm:py-28">
	<div class="mx-auto max-w-7xl px-6 lg:px-8">
		<div class="mx-auto max-w-2xl text-center" data-pricing-heading>
			<h2 class="font-display text-3xl font-bold tracking-tight text-[var(--color-neutral-950)] sm:text-4xl">
				Simple pricing. No surprises.
			</h2>
			<p class="mt-4 text-lg text-[var(--color-neutral-500)]">Start free, upgrade when you're ready. All plans include a 14-day trial.</p>

			<!-- Toggle -->
			<div class="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--color-neutral-100)] p-1">
				<button
					type="button"
					onclick={() => (yearly = false)}
					class="rounded-full px-4 py-1.5 text-sm font-medium transition-all {!yearly ? 'bg-white text-[var(--color-neutral-900)] shadow-sm' : 'text-[var(--color-neutral-500)]'}"
				>Monthly</button>
				<button
					type="button"
					onclick={() => (yearly = true)}
					class="rounded-full px-4 py-1.5 text-sm font-medium transition-all {yearly ? 'bg-white text-[var(--color-neutral-900)] shadow-sm' : 'text-[var(--color-neutral-500)]'}"
				>
					Yearly
					<span class="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Save 17%</span>
				</button>
			</div>
		</div>

		<div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
			{#each plans as plan, i}
				{@const price = yearly ? plan.yearlyPrice : plan.price}
				{@const isPopular = plan.badge === 'Most Popular'}
				<div
					data-pricing-card
					class="relative flex flex-col rounded-2xl border bg-white p-6 {isPopular ? 'border-[var(--color-brand-500)] ring-1 ring-[var(--color-brand-500)] shadow-lg' : 'border-[var(--color-neutral-200)]'}"
				>
					{#if plan.badge}
						<div class="absolute -top-3 left-1/2 -translate-x-1/2">
							<span class="rounded-full {isPopular ? 'bg-[var(--color-brand-600)]' : 'bg-[var(--color-neutral-800)]'} px-3 py-1 text-xs font-semibold text-white">{plan.badge}</span>
						</div>
					{/if}

					<h3 class="font-display text-lg font-bold text-[var(--color-neutral-900)]">{plan.name}</h3>
					<p class="mt-1 text-sm text-[var(--color-neutral-500)]">{plan.desc}</p>

					<div class="mt-4 flex items-baseline gap-1">
						<span class="font-display text-4xl font-bold text-[var(--color-neutral-950)]">${price === 0 ? '0' : price.toFixed(price % 1 === 0 ? 0 : 2)}</span>
						{#if plan.price > 0}
							<span class="text-sm text-[var(--color-neutral-500)]">/mo</span>
						{/if}
					</div>
					{#if yearly && plan.price > 0}
						<p class="mt-0.5 text-xs text-[var(--color-neutral-400)]"><s>${plan.price}/mo</s> billed annually</p>
					{/if}

					<a
						href={plan.href}
						class="mt-6 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-all {isPopular ? 'bg-[var(--color-brand-600)] text-white hover:bg-[var(--color-brand-700)] shadow-md' : 'border border-[var(--color-neutral-300)] text-[var(--color-neutral-700)] hover:bg-[var(--color-neutral-50)]'}"
					>{plan.cta}</a>

					<ul class="mt-6 flex-1 space-y-3 border-t border-[var(--color-neutral-100)] pt-6">
						{#each plan.features as feature}
							<li class="flex items-start gap-2 text-sm text-[var(--color-neutral-600)]">
								<Icon icon="ph:check-bold" width={14} class="mt-0.5 flex-shrink-0 text-[var(--color-brand-500)]" />
								{feature}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>

		<p class="mt-8 text-center text-sm text-[var(--color-neutral-400)]">
			All plans include: SSL, 99.9% uptime, daily backups, GDPR compliant
		</p>
	</div>
</section>


<!-- ═══════════════════════════════════════════════════════════════
     SECTION 6: FINAL CTA
     ═══════════════════════════════════════════════════════════════ -->
<section class="py-20 sm:py-28" style="background: var(--color-brand-950);">
	<div data-final-cta class="mx-auto max-w-3xl px-6 text-center lg:px-8">
		<h2 class="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
			Your clients deserve better<br class="hidden sm:block" /> than a Google Drive link.
		</h2>
		<p class="mt-4 text-lg text-[var(--color-brand-200)]">
			Try FlowDesk now — no signup, no credit card, no commitment.
		</p>
		<div class="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
			<a href="/demo" class="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-[var(--color-brand-700)] shadow-lg transition-all hover:bg-[var(--color-brand-50)] hover:shadow-xl">
				Try FlowDesk Free
				<Icon icon="ph:arrow-right-bold" width={18} class="transition-transform group-hover:translate-x-0.5" />
			</a>
			<a href="/register" class="inline-flex items-center gap-2 rounded-xl border border-white/20 px-7 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/10">
				Create Free Account
				<Icon icon="ph:arrow-right-bold" width={16} />
			</a>
		</div>
		<p class="mt-6 text-sm text-[var(--color-brand-300)]">Join 18,000+ professionals who've upgraded their client experience</p>
	</div>
</section>

</div>

<MarketingFooter />

<style>
	@keyframes marquee {
		0% { transform: translateX(0); }
		100% { transform: translateX(-50%); }
	}
	.animate-marquee {
		animation: marquee 30s linear infinite;
	}
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(8px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fadeIn {
		animation: fadeIn 0.4s ease-out;
	}
</style>
