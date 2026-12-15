<script lang="ts">
	import { ArrowRight, Pencil } from '@lucide/svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
</script>

<svelte:head>
	<title>Contenu — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1 class="font-display text-3xl">Contenu du site</h1>
<p class="mt-1 text-sm text-muted-foreground">
	Modifiez les textes et les photos. La mise en page reste inchangée.
</p>

<div class="mt-6 grid gap-4 sm:grid-cols-2">
	{#each data.pages as page (page.key)}
		<a
			href={`/admin/contenu/${page.key}`}
			class="group rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
		>
			<div class="flex items-start justify-between gap-3">
				<div>
					<h2 class="font-display text-xl">{page.label}</h2>
					{#if page.description}
						<p class="mt-1 text-sm text-muted-foreground">{page.description}</p>
					{/if}
				</div>
				<span
					class="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary"
				>
					<Pencil class="size-4" />
				</span>
			</div>
			<p class="mt-3 text-xs text-muted-foreground">
				{#if page.updatedAt}
					Modifié le {dateFormatter.format(page.updatedAt)}
				{:else}
					Contenu par défaut
				{/if}
			</p>
			<span class="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
				Voir la page
				<ArrowRight class="size-3.5" />
			</span>
		</a>
	{/each}
</div>
