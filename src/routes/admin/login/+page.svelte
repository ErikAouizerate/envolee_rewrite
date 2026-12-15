<script lang="ts">
	import { Lock } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import Logo from '$lib/components/Logo.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Connexion — {data.site.brandName}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="w-full max-w-sm rounded-3xl border border-border/80 bg-card p-8 shadow-soft">
	<div class="flex justify-center">
		<Logo height={34} />
	</div>
	<h1 class="mt-6 text-2xl uppercase">Espace apiculteur</h1>
	<p class="mt-1 text-sm text-muted-foreground">Connectez-vous pour gérer vos miels et commandes.</p>

	{#if form?.error}
		<p class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
			{form.error}
		</p>
	{/if}

	<form method="POST" action="?/login" class="mt-6 space-y-4">
		<div class="grid gap-2">
			<Label for="email">Email</Label>
			<Input id="email" name="email" type="email" required autocomplete="username" value={form?.email ?? ''} />
		</div>
		<div class="grid gap-2">
			<Label for="password">Mot de passe</Label>
			<Input id="password" name="password" type="password" required autocomplete="current-password" />
		</div>
		<Button type="submit" size="lg" class="mt-2 h-11 w-full rounded-full">
			<Lock class="size-4" />
			Se connecter
		</Button>
	</form>
</div>
