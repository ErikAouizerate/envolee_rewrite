<script lang="ts">
	import { ArrowLeft, ExternalLink } from '@lucide/svelte';
	import ContentEditor from '$lib/components/admin/ContentEditor.svelte';
	import { PAGE_PATHS } from '$lib/content/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const pagePath = $derived(PAGE_PATHS[data.page.key] ?? '/');
</script>

<svelte:head>
	<title>{data.page.label} — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<a
	href="/admin/contenu"
	class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
>
	<ArrowLeft class="size-4" />
	Retour au contenu
</a>

<div class="mt-3 flex flex-wrap items-center justify-between gap-3">
	<div>
		<h1 class="font-display text-3xl">{data.page.label}</h1>
		{#if data.page.description}
			<p class="mt-1 text-sm text-muted-foreground">{data.page.description}</p>
		{/if}
	</div>
	<a
		href={pagePath}
		target="_blank"
		class="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
	>
		<ExternalLink class="size-4" />
		Voir la page
	</a>
</div>

{#if form?.saved}
	<div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
		Contenu enregistré. Les modifications sont visibles immédiatement sur le site.
	</div>
{/if}
{#if form?.errors?.length}
	<div class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
		{#each form.errors as error}
			<p>{error}</p>
		{/each}
	</div>
{/if}

<div class="mt-6">
	{#key data.page.key}
		<ContentEditor
			page={data.page}
			content={data.content}
			media={data.media}
			mediaLookup={data.mediaLookup}
			products={data.products}
			site={data.site}
		/>
	{/key}
</div>
