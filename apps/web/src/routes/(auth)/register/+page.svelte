<script lang="ts">
	import { goto } from '$app/navigation';
	import { api, setAccessToken } from '$lib/api/client';
	import { setAuth } from '$lib/stores/auth.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let orgName = $state('');
	let loading = $state(false);
	let error = $state('');

	async function handleRegister(e: SubmitEvent) {
		e.preventDefault();
		loading = true;
		error = '';

		const result = await api.post<{
			user: any;
			organization: any;
			access_token: string;
			refresh_token: string;
		}>('/auth/register', { name, email, password, org_name: orgName });

		loading = false;

		if (result.ok) {
			setAccessToken(result.data.access_token);
			setAuth(result.data.user, result.data.organization);
			toast({ variant: 'success', title: 'Account created!', description: 'Welcome to FlowDesk' });
			goto('/dashboard');
		} else {
			error = result.error.message;
		}
	}
</script>

<svelte:head>
	<title>Sign up — FlowDesk</title>
</svelte:head>

<div class="rounded-[var(--radius-xl)] border border-[var(--color-neutral-200)] bg-white p-6 shadow-[var(--shadow-md)]">
	<h2 class="text-lg font-semibold text-[var(--color-neutral-900)]">Create your account</h2>
	<p class="mt-1 text-sm text-[var(--color-neutral-500)]">Start managing your freelance business</p>

	{#if error}
		<div class="mt-4 rounded-[var(--radius-md)] bg-red-50 px-4 py-3 text-sm text-red-700">
			{error}
		</div>
	{/if}

	<form onsubmit={handleRegister} class="mt-6 flex flex-col gap-4">
		<Input
			name="name"
			label="Full name"
			placeholder="Jane Doe"
			bind:value={name}
			required
			autocomplete="name"
			icon="ph:user-bold"
		/>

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
			placeholder="Min. 8 characters"
			bind:value={password}
			required
			autocomplete="new-password"
			hint="Must be at least 8 characters"
		/>

		<Input
			name="org_name"
			label="Organization name"
			placeholder="My Agency"
			bind:value={orgName}
			required
			icon="ph:buildings-bold"
			hint="This will be your workspace name"
		/>

		<Button type="submit" variant="primary" fullWidth {loading}>
			Create account
		</Button>
	</form>

	<p class="mt-6 text-center text-sm text-[var(--color-neutral-500)]">
		Already have an account?
		<a href="/login" class="font-medium text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)]">
			Log in
		</a>
	</p>
</div>
