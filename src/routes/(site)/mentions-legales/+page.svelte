<script lang="ts">
	import Markdown from '$lib/components/Markdown.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbJsonLd } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(`Mentions légales — ${data.site.brandName}`);
	const description = $derived(
		`Mentions légales de ${data.site.brandName} : éditeur du site, hébergement et informations légales de l’exploitation apicole.`
	);
	const jsonLd = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Mentions légales', path: '/mentions-legales' }
		])
	);
</script>

<Seo {title} {description} siteName={data.site.brandName} siteUrl={data.siteUrl} {jsonLd} />

<section class="container-site py-12 sm:py-16">
	<div class="mx-auto max-w-3xl">
		<h1 class="text-4xl leading-[0.92] uppercase">Mentions légales</h1>
		<Markdown source={data.content.mentionsLegales} class="mt-8" />
	</div>
</section>
