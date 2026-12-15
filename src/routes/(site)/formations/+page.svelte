<script lang="ts">
	import CoursesView from '$lib/components/site/CoursesView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { breadcrumbJsonLd, metaDescription } from '$lib/seo';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const content = $derived(data.content);

	const title = $derived(`Formations — ${data.site.brandName}`);
	const description = $derived(metaDescription(content.hero.subtitle));
	const jsonLd = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Formations', path: '/formations' }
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

<CoursesView {content} media={data.media} />
