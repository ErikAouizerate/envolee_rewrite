<script lang="ts">
	import HomeView from '$lib/components/site/HomeView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { absoluteUrl, metaDescription } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const content = $derived(data.content);
	const media = $derived(data.media);

	const title = $derived(`${data.site.brandName} — ${data.site.tagline}`);
	const description = $derived(metaDescription(content.hero.subtitle));
	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		'@id': `${data.siteUrl}/#webpage`,
		url: absoluteUrl(data.siteUrl, '/'),
		name: title,
		description,
		isPartOf: { '@id': `${data.siteUrl}/#website` },
		about: { '@id': `${data.siteUrl}/#business` },
		inLanguage: 'fr-FR'
	});
</script>

<Seo
	{title}
	{description}
	image={media[content.hero.image ?? -1]}
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
	{jsonLd}
/>

<HomeView {content} {media} products={data.products} />
