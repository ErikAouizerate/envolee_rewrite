<script lang="ts">
	import Markdown from '$lib/components/Markdown.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import ProductVisual from '$lib/components/ProductVisual.svelte';
	import { getAccent } from '$lib/design/accents';
	import { formatPrice } from '$lib/domain/money';
	import type { MediaInfo } from '$lib/media';

	type PreviewProduct = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent?: string | null;
		image?: MediaInfo | null;
		active?: boolean;
		variants: Array<{
			id: number;
			label: string;
			priceCents: number;
			stock: number;
			active: boolean;
		}>;
	};

	let { product }: { product: PreviewProduct } = $props();

	const accent = $derived(getAccent(product.accent));
	const activeVariants = $derived(product.variants.filter((variant) => variant.active));
</script>

<div class="space-y-10 p-6">
	{#if product.active === false}
		<div class="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-center text-sm text-muted-foreground">
			Produit masqué sur le site
		</div>
	{/if}

	<div>
		<p class="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
			Carte du catalogue
		</p>
		<div class="mt-3 max-w-sm">
			<ProductCard product={product} eager />
		</div>
	</div>

	<div class="border-t border-border/70 pt-8">
		<p class="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
			Fiche produit
		</p>
		<div class="mt-5 grid gap-8 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] sm:items-start">
			<ProductVisual accent={product.accent} image={product.image} class="max-w-[280px]" />
			<div style={`--tint: ${accent.blob}; --tint-text: ${accent.text}`}>
				<p class="eyebrow">Miel de crû</p>
				<h2 class="mt-2 text-4xl uppercase" style={`color: ${accent.text}`}>
					{product.title || 'Nom du miel'}
				</h2>
				<p class="script mt-2 text-2xl text-ink-soft">récolté en Ariège</p>
				<Markdown source={product.description} class="mt-4 text-sm text-ink-soft" />
				<div class="mt-5 space-y-1.5">
					{#each activeVariants as variant (variant.id)}
						<div class="flex justify-between border-b border-ink/10 pb-1 text-sm">
							<span>{variant.label}</span>
							<span class="font-semibold">{formatPrice(variant.priceCents)}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
