<script lang="ts">
	import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import Media from '$lib/components/Media.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { formatPrice, formatWeight } from '$lib/domain/money';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const minShipping = $derived(data.quotes.length ? Math.min(...data.quotes.map((q) => q.priceCents)) : null);
</script>

<Seo
	title={`Panier — ${data.site.brandName}`}
	description="Retrouvez vos miels sélectionnés et finalisez votre commande en quelques étapes."
	noindex
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
/>

<section class="container-site py-10 sm:py-14">
	<h1 class="text-4xl leading-[0.92] uppercase sm:text-5xl">Votre panier</h1>

	{#if data.issues.length > 0}
		<div class="mt-6 space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
			{#each data.issues as issue}
				<p>{issue}</p>
			{/each}
		</div>
	{/if}

	{#if data.lines.length === 0}
		<div class="mt-10 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
			<ShoppingBag class="mx-auto size-8 text-muted-foreground/70" />
			<h2 class="mt-4 font-display text-2xl">Votre panier est vide</h2>
			<p class="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
				Il ne reste qu’à choisir un miel pour la prochaine tartine.
			</p>
			<Button href="/miels" size="lg" class="mt-7 h-11 rounded-full px-6">
				Voir les miels
				<ArrowRight class="ml-1 size-4" />
			</Button>
		</div>
	{:else}
		<div class="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
			<ul class="space-y-4">
				{#each data.lines as line (line.variantId)}
					<li class="flex gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-soft">
						<a href={`/miels/${line.productSlug}`} class="shrink-0">
							<Media
								media={data.mediaByProduct[line.productId] ?? null}
								class="size-24 rounded-xl object-cover sm:size-28"
								sizes="112px"
							/>
						</a>
						<div class="flex min-w-0 flex-1 flex-col">
							<div class="flex items-start justify-between gap-3">
								<div class="min-w-0">
									<a
										href={`/miels/${line.productSlug}`}
										class="font-display text-lg leading-snug hover:text-primary"
									>
										{line.productTitle}
									</a>
									<p class="mt-0.5 text-sm text-muted-foreground">
										{line.variantLabel} · {formatPrice(line.unitPriceCents)}
									</p>
								</div>
								<form method="POST" action="?/remove" use:enhance>
									<input type="hidden" name="variantId" value={line.variantId} />
									<button
										type="submit"
										class="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
										aria-label={`Retirer ${line.productTitle} ${line.variantLabel}`}
									>
										<Trash2 class="size-4" />
									</button>
								</form>
							</div>

							<div class="mt-auto flex items-center justify-between gap-3 pt-3">
								<form
									method="POST"
									action="?/update"
									class="inline-flex items-center rounded-full border border-border"
									use:enhance
								>
									<input type="hidden" name="variantId" value={line.variantId} />
									<button
										type="button"
										class="inline-flex size-9 items-center justify-center rounded-l-full text-muted-foreground hover:bg-muted"
										aria-label="Diminuer"
										onclick={(e) => {
											const form = e.currentTarget.form;
											const input = form?.querySelector<HTMLInputElement>('input[name="qty"]');
											if (input) {
												input.value = String(Math.max(1, Number(input.value) - 1));
												form?.requestSubmit();
											}
										}}
									>
										<Minus class="size-3.5" />
									</button>
									<input
										type="number"
										name="qty"
										value={line.qty}
										min="1"
										max={Math.min(line.stock, 20)}
										class="h-9 w-11 border-x border-border bg-transparent text-center text-sm [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
										aria-label="Quantité"
										onchange={(e) => e.currentTarget.form?.requestSubmit()}
									/>
									<button
										type="button"
										class="inline-flex size-9 items-center justify-center rounded-r-full text-muted-foreground hover:bg-muted"
										aria-label="Augmenter"
										onclick={(e) => {
											const form = e.currentTarget.form;
											const input = form?.querySelector<HTMLInputElement>('input[name="qty"]');
											if (input) {
												input.value = String(
													Math.min(Math.min(line.stock, 20), Number(input.value) + 1)
												);
												form?.requestSubmit();
											}
										}}
									>
										<Plus class="size-3.5" />
									</button>
								</form>

								<p class="font-display text-lg font-semibold">
									{formatPrice(line.unitPriceCents * line.qty)}
								</p>
							</div>
						</div>
					</li>
				{/each}
			</ul>

			<aside class="h-fit rounded-2xl border border-border/80 bg-card p-6 shadow-soft lg:sticky lg:top-24">
				<h2 class="text-lg uppercase">Récapitulatif</h2>
				<dl class="mt-4 space-y-2 text-sm">
					<div class="flex justify-between">
						<dt class="text-muted-foreground">Sous-total</dt>
						<dd class="font-medium">{formatPrice(data.subtotalCents)}</dd>
					</div>
					<div class="flex justify-between">
						<dt class="text-muted-foreground">Poids du colis</dt>
						<dd>{formatWeight(data.totalWeightG)}</dd>
					</div>
					<div class="flex justify-between">
						<dt class="text-muted-foreground">Frais de port</dt>
						<dd>
							{#if minShipping !== null}
								à partir de {formatPrice(minShipping)}
							{:else}
								<span class="text-destructive">indisponible</span>
							{/if}
						</dd>
					</div>
				</dl>
				{#if data.quotes.length > 0}
					<Button href="/commande" size="lg" class="mt-6 h-12 w-full rounded-full text-[0.95rem]">
						Passer commande
						<ArrowRight class="ml-1 size-4" />
					</Button>
					<p class="mt-3 text-center text-xs text-muted-foreground">
						Paiement sécurisé · Livraison suivie
					</p>
				{:else}
					<p class="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
						Aucun mode de livraison ne convient à ce colis. Contactez-nous pour une solution sur mesure.
					</p>
				{/if}
			</aside>
		</div>
	{/if}
</section>
