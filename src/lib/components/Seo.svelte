<script lang="ts">
	import { page } from '$app/state';
	import {
		absoluteUrl,
		fallbackImageUrl,
		mediaImageUrl,
		serializeJsonLd,
		SITE_LOCALE
	} from '$lib/seo';
	import type { MediaInfo } from '$lib/media';

	let {
		title,
		description,
		image = null,
		type = 'website',
		noindex = false,
		jsonLd = null,
		siteName,
		siteUrl
	}: {
		title: string;
		description: string;
		image?: MediaInfo | null;
		type?: 'website' | 'article' | 'product';
		noindex?: boolean;
		jsonLd?: Record<string, unknown> | Array<Record<string, unknown>> | null;
		siteName: string;
		siteUrl: string;
	} = $props();

	const canonical = $derived(absoluteUrl(siteUrl, page.url.pathname));
	const imageHref = $derived(mediaImageUrl(siteUrl, image) ?? fallbackImageUrl(siteUrl));
	const imageAlt = $derived(image?.alt || title);
	const imageWidth = $derived(image?.width ?? 438);
	const imageHeight = $derived(image?.height ?? 276);
	const imageType = $derived(image ? 'image/webp' : 'image/png');
	const robots = $derived(noindex ? 'noindex,nofollow' : 'index,follow');
	const jsonLdItems = $derived(
		jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="robots" content={robots} />
	{#if !noindex}
		<link rel="canonical" href={canonical} />
	{/if}

	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if !noindex}
		<meta property="og:url" content={canonical} />
	{/if}
	<meta property="og:image" content={imageHref} />
	<meta property="og:image:type" content={imageType} />
	<meta property="og:image:width" content={String(imageWidth)} />
	<meta property="og:image:height" content={String(imageHeight)} />
	<meta property="og:image:alt" content={imageAlt} />

	<meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageHref} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each jsonLdItems as item, i (i)}
		{@html `<script type="application/ld+json">${serializeJsonLd(item)}</script>`}
	{/each}
</svelte:head>
