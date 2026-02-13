<script lang="ts">
	import { goto } from '$app/navigation';
	import { api, setAccessToken } from '$lib/api/client';
	import { setAuth } from '$lib/stores/auth.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let email = $state('');
	let password = $state('');
	let loading = $state(false);
	let error = $state('');

	async function handleLogin(e: SubmitEvent) {
		e.preventDefault();
		loading = true;
		error = '';

		const result = await api.post<{
			user: any;
			organization: any;
			access_token: string;
			refresh_token: string;
		}>('/auth/login', { email, password });

		loading = false;

		if (result.ok) {
			setAccessToken(result.data.access_token);
			setAuth(result.data.user, result.data.organization);
			toast({ variant: 'success', title: 'Welcome back!' });
			goto('/dashboard');
		} else {
			error = result.error.message;
		}
	}

	async function handleMagicLink() {
		if (!email) {
			error = 'Please enter your email first';
			return;
		}
		loading = true;
		error = '';

		const result = await api.post('/auth/magic-link/request', { email });
		loading = false;

		if (result.ok) {
			toast({ variant: 'success', title: 'Magic link sent', description: 'Check your email for a login link' });
		} else {
			error = result.error.message;
		}
	}
</script>

<svelte:head>
	<title>Log in — FlowDesk</title>
</svelte:head>

<div class="rounded-[var(--radius-xl)] border border-[var(--color-neutral-200)] bg-white p-6 shadow-[var(--shadow-md)]">
	<h2 class="text-lg font-semibold text-[var(--color-neutral-900)]">Log in to your account</h2>
	<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Enter your credentials to continue</p>

	{#if error}
		<div class="mt-4 rounded-[var(--radius-md)] bg-red-50 px-4 py-3 text-sm text-red-700">
			{error}
		</div>
	{/if}

	<form onsubmit={handleLogin} class="mt-6 flex flex-col gap-4">
		<Input
			name="email"
			label="Email"
			type="email"
			placeholder="you@example.com"
			bind:value={email}
			required
			autocomplete="email"
			icon="ph:envelope-bold"
		/>

		<Input
			name="password"
			label="Password"
			type="password"
			placeholder="••••••••"
			bind:value={password}
			required
			autocomplete="current-password"
		/>

		<Button type="submit" variant="primary" fullWidth {loading}>
			Log in
		</Button>
	</form>

	<div class="mt-4 flex items-center gap-3">
		<div class="h-px flex-1 bg-[var(--color-neutral-200)]"></div>
		<span class="text-xs text-[var(--color-neutral-400)]">or</span>
		<div class="h-px flex-1 bg-[var(--color-neutral-200)]"></div>
	</div>

	<div class="mt-4">
		<Button variant="secondary" fullWidth onclick={handleMagicLink}>
			Send magic link
		</Button>
	</div>

	<p class="mt-6 text-center text-sm text-[var(--color-neutral-500)]">
		Don't have an account?
		<a href="/register" class="font-medium text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)]">
			Sign up
		</a>
	</p>
</div>
