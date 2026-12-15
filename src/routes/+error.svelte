<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';

	const title = $derived(
		page.status === 404 ? 'Cette page n’existe pas' : 'Une erreur est survenue'
	);
</script>

<svelte:head>
	<title>{title} — {page.status}</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
	<p class="eyebrow">{page.status}</p>
	<h1 class="mt-4 text-4xl uppercase sm:text-5xl">{title}</h1>
	<p class="mt-4 max-w-md text-sm text-muted-foreground">
		{page.status === 404
			? 'Le lien est peut-être obsolète, ou la page a été déplacée.'
			: page.error?.message || 'Réessayez dans un instant.'}
	</p>
	<div class="mt-8 flex flex-wrap items-center justify-center gap-3">
		<Button href="/" class="h-11 rounded-full px-6">Retour à l’accueil</Button>
		<Button href="/miels" variant="outline" class="h-11 rounded-full px-6">Voir les miels</Button>
	</div>
</main>
