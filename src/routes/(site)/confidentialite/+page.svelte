<script lang="ts">
	import Markdown from '$lib/components/Markdown.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbJsonLd } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(`Politique de confidentialité — ${data.site.brandName}`);
	const description = $derived(
		`Politique de confidentialité de ${data.site.brandName} : données collectées, cookies, durée de conservation et exercice de vos droits.`
	);
	const jsonLd = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Politique de confidentialité', path: '/confidentialite' }
		])
	);
</script>

<Seo {title} {description} siteName={data.site.brandName} siteUrl={data.siteUrl} {jsonLd} />

<section class="container-site py-12 sm:py-16">
	<div class="mx-auto max-w-3xl">
		<h1 class="text-4xl leading-[0.92] uppercase">Politique de confidentialité</h1>
		<Markdown source={data.content.confidentialite} class="mt-8" />
	</div>
</section>
