<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import PageHero from '$lib/components/PageHero.svelte';
	import HomeView from '$lib/components/site/HomeView.svelte';
	import HoneysView from '$lib/components/site/HoneysView.svelte';
	import FarmingView from '$lib/components/site/FarmingView.svelte';
	import CoursesView from '$lib/components/site/CoursesView.svelte';
	import type { MediaInfo } from '$lib/media';

	type PreviewProduct = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent?: string | null;
		image?: MediaInfo | null;
		variants: Array<{
			id: number;
			label: string;
			priceCents: number;
			stock: number;
			active: boolean;
		}>;
	};
	type SiteContent = {
		brandName: string;
		tagline: string;
		contactEmail: string;
		phone: string;
		location: string;
		footerNote: string;
	};

	let {
		pageKey,
		content,
		media,
		products,
		site
	}: {
		pageKey: string;
		content: Record<string, unknown>;
		media: Record<number, MediaInfo>;
		products: PreviewProduct[];
		site: SiteContent;
	} = $props();

	// Le brouillon est validé côté serveur à l'enregistrement : l'aperçu tolère
	// les champs momentanément incomplets.
	const draft = $derived(content as any);
</script>

{#if pageKey === 'home'}
	<HomeView content={draft} {media} {products} />
{:else if pageKey === 'honeys'}
	<HoneysView content={draft} {media} {products} />
{:else if pageKey === 'farming'}
	<FarmingView content={draft} {media} />
{:else if pageKey === 'courses'}
	<CoursesView content={draft} {media} />
{:else if pageKey === 'contact'}
	<PageHero
		title={draft.hero?.title ?? ''}
		subtitle={draft.hero?.subtitle ?? ''}
		media={media[draft.hero?.image ?? -1]}
	/>
	<section class="container-site py-14 sm:py-20">
		<div class="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
			<div>
				<Markdown source={draft.intro} />
				<div class="mt-8 space-y-4 text-sm">
					{#if site.contactEmail}
						<div class="flex items-center gap-3">
							<span class="inline-flex size-10 items-center justify-center rounded-xl bg-honey-soft"></span>
							<span class="break-all">{site.contactEmail}</span>
						</div>
					{/if}
					{#if site.location}
						<div class="flex items-center gap-3 text-muted-foreground">
							<span class="inline-flex size-10 items-center justify-center rounded-xl bg-accent"></span>
							<span>{site.location}</span>
						</div>
					{/if}
				</div>
			</div>
			<div class="rounded-3xl border border-border/80 bg-card p-6 shadow-soft sm:p-8">
				<div class="space-y-5">
					<div class="grid gap-5 sm:grid-cols-2">
						<div class="grid gap-2">
							<span class="text-sm font-medium">Votre nom</span>
							<div class="h-8 rounded-lg border border-input bg-background"></div>
						</div>
						<div class="grid gap-2">
							<span class="text-sm font-medium">Votre email</span>
							<div class="h-8 rounded-lg border border-input bg-background"></div>
						</div>
					</div>
					<div class="grid gap-2">
						<span class="text-sm font-medium">Votre message</span>
						<div class="h-36 rounded-lg border border-input bg-background"></div>
					</div>
					<div class="inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground">
						Envoyer le message
					</div>
				</div>
			</div>
		</div>
	</section>
{:else if pageKey === 'legal'}
	<section class="container-site py-12 sm:py-16">
		<div class="mx-auto max-w-3xl space-y-16">
			<div>
				<h1 class="text-4xl leading-[0.92] uppercase">Mentions légales</h1>
				<Markdown source={draft.mentionsLegales} class="mt-8" />
			</div>
			<div>
				<h1 class="text-4xl leading-[0.92] uppercase">Conditions générales de vente</h1>
				<Markdown source={draft.cgv} class="mt-8" />
			</div>
			<div>
				<h1 class="text-4xl leading-[0.92] uppercase">Politique de confidentialité</h1>
				<Markdown source={draft.confidentialite} class="mt-8" />
			</div>
		</div>
	</section>
{:else if pageKey === 'site'}
	<div class="min-h-[520px]">
		<Header brandName={site.brandName} tagline={site.tagline} cartCount={0} />
		<div class="container-site py-16 text-center">
			<p class="eyebrow">Identité du site</p>
			<h1 class="mt-4 text-5xl uppercase">{site.brandName}</h1>
			<p class="script mt-3 text-3xl text-ink-soft">{site.tagline}</p>
			{#if site.phone}
				<p class="mt-3 text-sm text-ink-soft">{site.phone}</p>
			{/if}
		</div>
		<Footer
			brandName={site.brandName}
			tagline={site.tagline}
			location={site.location}
			footerNote={site.footerNote}
			contactEmail={site.contactEmail}
		/>
	</div>
{/if}
