<script lang="ts">
	import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Sprout, Truck, Weight } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import Markdown from '$lib/components/Markdown.svelte';
	import ProductVisual from '$lib/components/ProductVisual.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import {
		absoluteUrl,
		breadcrumbJsonLd,
		fallbackImageUrl,
		mediaImageUrl,
		metaDescription,
		stripMarkdown
	} from '$lib/seo';
	import { formatPrice, formatWeight } from '$lib/domain/money';
	import { getAccent } from '$lib/design/accents';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const product = $derived(data.product);
	const accent = $derived(getAccent(product.accent));
	const activeVariants = $derived(product.variants.filter((v) => v.active));

	// Le premier pot disponible est sélectionné par défaut (le groupe radio
	// reste piloté par bind:group, sinon aucun input n'est coché).
	const initialVariants = untrack(() => product.variants.filter((v) => v.active));
	let selectedId = $state<number | null>(
		initialVariants.find((v) => v.stock > 0)?.id ?? initialVariants[0]?.id ?? null
	);
	let qty = $state(1);
	let adding = $state(false);

	const selected = $derived(
		activeVariants.find((v) => v.id === selectedId) ??
			activeVariants.find((v) => v.stock > 0) ??
			activeVariants[0]
	);

	const totalStock = $derived(activeVariants.reduce((sum, v) => sum + v.stock, 0));
	const maxQty = $derived(selected ? Math.min(selected.stock, 20) : 1);

	$effect(() => {
		if (selected && qty > Math.max(1, maxQty)) qty = Math.max(1, maxQty);
	});

	const seoTitle = $derived(`Miel de ${product.title} — ${data.site.brandName}`);
	const seoDescription = $derived(
		metaDescription(product.description) || `Miel de ${product.title} récolté en Ariège.`
	);
	const productUrl = $derived(absoluteUrl(data.siteUrl, `/miels/${product.slug}`));
	const prices = $derived(activeVariants.map((variant) => variant.priceCents));

	const productJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'Product',
		'@id': `${productUrl}#product`,
		name: `Miel de ${product.title}`,
		description: stripMarkdown(product.description),
		image: [mediaImageUrl(data.siteUrl, product.image) ?? fallbackImageUrl(data.siteUrl)],
		brand: { '@type': 'Brand', name: data.site.brandName },
		category: 'Miel',
		url: productUrl,
		offers:
			prices.length > 0
				? {
						'@type': 'AggregateOffer',
						url: productUrl,
						priceCurrency: 'EUR',
						lowPrice: (Math.min(...prices) / 100).toFixed(2),
						highPrice: (Math.max(...prices) / 100).toFixed(2),
						offerCount: prices.length,
						availability:
							totalStock > 0
								? 'https://schema.org/InStock'
								: 'https://schema.org/OutOfStock',
						seller: { '@type': 'Organization', name: data.site.brandName }
					}
				: {
						'@type': 'Offer',
						url: productUrl,
						priceCurrency: 'EUR',
						availability: 'https://schema.org/OutOfStock',
						seller: { '@type': 'Organization', name: data.site.brandName }
					}
	});

	const breadcrumbs = $derived(
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Les miels', path: '/miels' },
			{ name: `Miel de ${product.title}`, path: `/miels/${product.slug}` }
		])
	);
</script>

<Seo
	title={seoTitle}
	description={seoDescription}
	image={product.image}
	type="product"
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
	jsonLd={[productJsonLd, breadcrumbs]}
/>

<section
	class="container-site py-8 sm:py-12"
	style={`--tint: ${accent.blob}; --tint-text: ${accent.text}`}
>
	<a
		href="/miels"
		class="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase transition-colors hover:text-ink"
	>
		<ArrowLeft class="size-4" />
		Tous les miels
	</a>

	<div class="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
		<!-- Visuel : le pot au premier plan, l'étiquette peinte en retrait -->
		<ProductVisual accent={product.accent} image={product.image} class="lg:max-w-none" />

		<div>
			<div class="flex items-center gap-3">
				<span class="eyebrow">Miel de crû</span>
				<span class="inline-block h-[2px] w-6 rounded-full bg-mint"></span>
				{#if totalStock > 0}
					<span class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
						<span class="inline-block size-2 rounded-full" style={`background: ${accent.blob}`}></span>
						En stock
					</span>
				{:else}
					<span class="text-[11px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
						Rupture de stock
					</span>
				{/if}
			</div>

			<h1 class="mt-3 text-5xl leading-[0.9] uppercase sm:text-6xl" style={`color: ${accent.text}`}>
				{product.title}
			</h1>
			<p class="script mt-3 text-3xl text-ink-soft">récolté en Ariège</p>

			<Markdown source={product.description} class="mt-5 text-ink-soft" />

			{#if activeVariants.length > 0}
				<form
					method="POST"
					action="?/add"
					class="mt-8"
					use:enhance={() => {
						adding = true;
						return async ({ update }) => {
							await update();
							adding = false;
						};
					}}
				>
					<fieldset>
						<legend class="eyebrow">Choisissez votre pot</legend>
						<div class="mt-3 grid gap-2.5 sm:grid-cols-2">
							{#each activeVariants as variant (variant.id)}
								<label
									class="has-[:checked]:border-ink/70 has-[:checked]:bg-paper-light relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink/15 bg-card/60 px-4 py-3 transition-colors hover:border-ink/40 {variant.stock <=
									0
										? 'pointer-events-none opacity-50'
										: ''}"
								>
									<input
										type="radio"
										name="variantId"
										value={variant.id}
										class="sr-only"
										bind:group={selectedId}
										disabled={variant.stock <= 0}
									/>
									<span class="flex flex-col">
										<span class="text-sm font-semibold">{variant.label}</span>
										<span class="text-xs text-ink-soft">
											{variant.stock > 0 ? `${variant.stock} en stock` : 'Épuisé'}
										</span>
									</span>
									<span class="font-display text-base font-extrabold">
										{formatPrice(variant.priceCents)}
									</span>
								</label>
							{/each}
						</div>
					</fieldset>

					{#if selected && selected.stock > 0}
						<div class="mt-6 flex flex-wrap items-center gap-3">
							<div
								class="inline-flex items-center rounded-full border border-ink/20 bg-paper-light"
								role="group"
								aria-label="Quantité"
							>
								<button
									type="button"
									class="inline-flex size-10 items-center justify-center rounded-l-full text-ink-soft transition-colors hover:bg-secondary disabled:opacity-40"
									onclick={() => (qty = Math.max(1, qty - 1))}
									disabled={qty <= 1}
									aria-label="Diminuer la quantité"
								>
									<Minus class="size-4" />
								</button>
								<input
									type="number"
									name="qty"
									min="1"
									max={maxQty}
									bind:value={qty}
									class="h-10 w-12 border-x border-ink/15 bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
								/>
								<button
									type="button"
									class="inline-flex size-10 items-center justify-center rounded-r-full text-ink-soft transition-colors hover:bg-secondary disabled:opacity-40"
									onclick={() => qty = Math.min(maxQty, qty + 1)}
									disabled={qty >= maxQty}
									aria-label="Augmenter la quantité"
								>
									<Plus class="size-4" />
								</button>
							</div>

							<Button
								type="submit"
								size="lg"
								class="h-11 flex-1 rounded-full px-6 text-[0.95rem] font-semibold"
								disabled={adding}
							>
								<ShoppingBag class="size-4" />
								{adding ? 'Ajout…' : `Ajouter — ${formatPrice(selected.priceCents * qty)}`}
							</Button>
						</div>
					{:else}
						<p class="mt-6 text-sm text-ink-soft">
							Ce miel est momentanément épuisé. Revenez à la prochaine récolte.
						</p>
					{/if}

					{#if form?.added}
						<div
							class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint/50 bg-mint/10 px-4 py-3 text-sm text-ink"
							role="status"
						>
							<span class="inline-flex items-center gap-2">
								<Check class="size-4 text-mint" />
								Ajouté à votre panier.
							</span>
							<a href="/panier" class="font-semibold underline underline-offset-4">
								Voir le panier
							</a>
						</div>
					{/if}
					{#if form?.message}
						<p class="mt-4 text-sm text-destructive">{form.message}</p>
					{/if}
				</form>
			{/if}

			<dl class="mt-8 grid gap-3 border-t border-ink/15 pt-6 text-sm">
				<div class="flex items-center gap-3 text-ink-soft">
					<Truck class="size-4 shrink-0 text-mint" />
					<span>Expédition suivie sous 2 à 4 jours ouvrés, pots calés et protégés.</span>
				</div>
				<div class="flex items-center gap-3 text-ink-soft">
					<Weight class="size-4 shrink-0 text-mint" />
					<span>
						Poids d’expédition : {selected ? formatWeight(selected.weightG) : '—'} (pot + emballage)
					</span>
				</div>
				<div class="flex items-center gap-3 text-ink-soft">
					<Sprout class="size-4 shrink-0 text-mint" />
					<span>Exploitation labélisée Agriculture Biologique.</span>
				</div>
			</dl>
		</div>
	</div>
</section>
