<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import ProductForm from '$lib/components/admin/ProductForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Modifier {data.product.title} — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<a
	href="/admin/produits"
	class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
>
	<ArrowLeft class="size-4" />
	Retour aux produits
</a>
<h1 class="mt-3 font-display text-3xl">{data.product.title}</h1>

{#if form?.errors?.length}
	<div class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
		{#each form.errors as error}
			<p>{error}</p>
		{/each}
	</div>
{/if}

<div class="mt-6">
	<ProductForm product={data.product} media={data.media} />
</div>
