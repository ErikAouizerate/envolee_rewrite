<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import LabelArt from '$lib/components/LabelArt.svelte';
	import Media from '$lib/components/Media.svelte';
	import { getAccent } from '$lib/design/accents';
	import { formatPrice } from '$lib/domain/money';
	import type { MediaInfo } from '$lib/media';

	type CardProduct = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent?: string | null;
		image?: MediaInfo | null;
		variants: Array<{ id: number; label: string; priceCents: number; stock: number; active: boolean }>;
	};

	let { product, eager = false }: { product: CardProduct; eager?: boolean } = $props();

	const accent = $derived(getAccent(product.accent));
	const activeVariants = $derived(product.variants.filter((v) => v.active));
	const minPrice = $derived(
		activeVariants.length ? Math.min(...activeVariants.map((v) => v.priceCents)) : null
	);
	const inStock = $derived(activeVariants.some((v) => v.stock > 0));
	const weights = $derived(activeVariants.map((v) => v.label.replace(/^Pot de\s*/i, '')).join(' · '));
</script>

<article
	class="group relative flex h-full flex-col rounded-2xl border border-ink/12 bg-paper-light p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-mat sm:p-5"
	style={`--tint: ${accent.blob}; --tint-text: ${accent.text}`}
>
	<a href={`/miels/${product.slug}`} class="flex flex-1 flex-col">
		<div class="relative">
			{#if product.image}
				<!-- Le pot reste le sujet ; l'étiquette peinte l'accompagne en médaillon discret. -->
				<div class="relative pr-5 pb-6">
					<div class="photo-mat relative z-10 rotate-[-0.8deg] rounded-xl transition-transform duration-300 group-hover:rotate-0">
						<Media
							media={product.image}
							class="aspect-[4/5] w-full rounded-lg object-cover"
							sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
							loading={eager ? 'eager' : 'lazy'}
						/>
					</div>
					<LabelArt
						accent={product.accent}
						draw="hover"
						class="absolute right-0 bottom-0 z-20 w-[42%] rotate-[5deg] opacity-90"
					/>
				</div>
			{:else}
				<div class="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl border border-ink/10 bg-paper">
					<LabelArt accent={product.accent} draw="hover" class="w-[70%] opacity-85" />
				</div>
			{/if}
			<span
				class="absolute top-1 right-1 z-20 inline-flex size-8 items-center justify-center rounded-full border border-ink/15 bg-paper text-ink transition-colors group-hover:border-ink/40 group-hover:bg-primary"
				aria-hidden="true"
			>
				<ArrowUpRight class="size-4" />
			</span>
		</div>

		<div class="mt-3 flex items-baseline justify-between gap-2">
			<p class="text-sm lowercase text-ink-soft">miel de</p>
			<span class="text-[11px] font-medium text-ink-soft">
				{weights}
			</span>
		</div>
		<h3 class="mt-0.5 text-[1.6rem] leading-[0.95] uppercase sm:text-[1.85rem]" style={`color: var(--tint-text)`}>
			{product.title}
		</h3>
		<p class="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
			{product.description}
		</p>
	</a>

	<div class="mt-4 flex items-end justify-between gap-3 border-t border-ink/12 pt-3">
		<div>
			{#if minPrice !== null}
				<p class="font-display text-lg font-extrabold">{formatPrice(minPrice)}</p>
				{#if activeVariants.length > 1}
					<p class="text-[11px] text-ink-soft">à partir de</p>
				{/if}
			{/if}
		</div>
		{#if inStock}
			<span class="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-soft">
				<span class="inline-block size-2 rounded-full" style={`background: ${accent.blob}`}></span>
				En stock
			</span>
		{:else}
			<span class="text-[11px] font-medium text-ink-soft">Rupture</span>
		{/if}
	</div>
</article>
