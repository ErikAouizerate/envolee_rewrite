<script lang="ts">
	import Markdown from '$lib/components/Markdown.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbJsonLd } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(`Conditions générales de vente — ${data.site.brandName}`);
	const description = $derived(
		`Conditions générales de vente de ${data.site.brandName} : prix, paiement, livraison, droit de rétractation et litiges.`
	);
	const jsonLd = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Conditions générales de vente', path: '/cgv' }
		])
	);
</script>

<Seo {title} {description} siteName={data.site.brandName} siteUrl={data.siteUrl} {jsonLd} />

<section class="container-site py-12 sm:py-16">
	<div class="mx-auto max-w-3xl">
		<h1 class="text-4xl leading-[0.92] uppercase">Conditions générales de vente</h1>
		<Markdown source={data.content.cgv} class="mt-8" />
	</div>
</section>
