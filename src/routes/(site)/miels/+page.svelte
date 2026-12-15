<script lang="ts">
	import HoneysView from '$lib/components/site/HoneysView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { absoluteUrl, breadcrumbJsonLd, metaDescription } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const content = $derived(data.content);
	const media = $derived(data.media);

	const title = $derived(`Les miels — ${data.site.brandName}`);
	const description = $derived(metaDescription(content.hero.subtitle));
	const jsonLd = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			'@id': absoluteUrl(data.siteUrl, '/miels#page'),
			url: absoluteUrl(data.siteUrl, '/miels'),
			name: title,
			description,
			isPartOf: { '@id': `${data.siteUrl}/#website` },
			mainEntity: {
				'@type': 'ItemList',
				itemListElement: data.products.map((product, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					url: absoluteUrl(data.siteUrl, `/miels/${product.slug}`),
					name: `Miel de ${product.title}`
				}))
			}
		},
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Les miels', path: '/miels' }
		])
	]);
</script>

<Seo
	{title}
	{description}
	image={media[content.hero.image ?? -1]}
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
	{jsonLd}
/>

<HoneysView {content} {media} products={data.products} />
