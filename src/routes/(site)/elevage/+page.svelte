<script lang="ts">
	import FarmingView from '$lib/components/site/FarmingView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbJsonLd, metaDescription } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const content = $derived(data.content);

	const title = $derived(`Élevage — ${data.site.brandName}`);
	const description = $derived(metaDescription(content.hero.subtitle));
	const jsonLd = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Élevage', path: '/elevage' }
		])
	);
</script>

<Seo
	{title}
	{description}
	image={data.media[content.hero.image ?? -1]}
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
	{jsonLd}
/>

<FarmingView {content} media={data.media} />
