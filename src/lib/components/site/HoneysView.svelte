<script lang="ts">
	import PageHero from '$lib/components/PageHero.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import { reveal } from '$lib/actions/reveal';
	import type { MediaInfo } from '$lib/media';

	type HoneysContent = {
		hero: { title: string; subtitle: string; image: number | null };
		intro: string;
	};

	type HoneysProduct = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent?: string | null;
		image?: MediaInfo | null;
		variants: Array<{ id: number; label: string; priceCents: number; stock: number; active: boolean }>;
	};

	let {
		content,
		media,
		products
	}: {
		content: HoneysContent;
		media: Record<number, MediaInfo>;
		products: HoneysProduct[];
	} = $props();
</script>

<PageHero
	title={content.hero.title}
	subtitle={content.hero.subtitle}
	script="six cuvées, six couleurs"
	eyebrow="Récoltes de l’année"
	media={media[content.hero.image ?? -1]}
/>

<section class="container-site py-12 sm:py-16">
	<Markdown source={content.intro} class="max-w-3xl" />

	{#if products.length > 0}
		<div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each products as product, i (product.id)}
				<div use:reveal={{ delay: (i % 3) * 80 }}>
					<ProductCard {product} />
				</div>
			{/each}
		</div>
	{:else}
		<p
			class="mt-12 rounded-2xl border border-dashed border-ink/25 p-12 text-center text-sm text-ink-soft"
		>
			Aucun miel en vente pour le moment. Les récoltes arrivent bientôt !
		</p>
	{/if}
</section>
