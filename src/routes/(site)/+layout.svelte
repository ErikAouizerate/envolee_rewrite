<script lang="ts">
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { absoluteUrl, fallbackImageUrl, SITE_LOCALE, serializeJsonLd } from '$lib/seo';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const businessId = $derived(`${data.siteUrl}/#business`);
	const websiteId = $derived(`${data.siteUrl}/#website`);

	const structuredData = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'LocalBusiness',
			'@id': businessId,
			name: data.site.brandName,
			description: data.site.tagline || data.site.footerNote,
			url: data.siteUrl,
			image: fallbackImageUrl(data.siteUrl),
			logo: absoluteUrl(data.siteUrl, '/brand/logo.png'),
			email: data.site.contactEmail || undefined,
			telephone: data.site.phone || undefined,
			address: {
				'@type': 'PostalAddress',
				addressLocality: data.site.location || undefined,
				addressCountry: 'FR'
			},
			areaServed: data.site.location || 'Ariège',
			priceRange: '€€'
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			'@id': websiteId,
			name: data.site.brandName,
			description: data.site.tagline,
			url: data.siteUrl,
			inLanguage: SITE_LOCALE.replace('_', '-'),
			publisher: { '@id': businessId }
		}
	]);

	const showStructuredData = $derived(!/^\/(panier|commande)(\/|$)/.test(page.url.pathname));
</script>

<svelte:head>
	{#if showStructuredData}
		{#each structuredData as item, i (i)}
			{@html `<script type="application/ld+json">${serializeJsonLd(item)}</script>`}
		{/each}
	{/if}
</svelte:head>

<div class="flex min-h-screen flex-col">
	<Header
		brandName={data.site.brandName}
		tagline={data.site.tagline}
		cartCount={data.cartCount}
	/>
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer
		brandName={data.site.brandName}
		tagline={data.site.tagline}
		location={data.site.location}
		footerNote={data.site.footerNote}
		contactEmail={data.site.contactEmail}
	/>
</div>
