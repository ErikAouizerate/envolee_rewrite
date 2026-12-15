<script lang="ts">
	import { ExternalLink, Minus, Pencil, Plus, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { mediaSrc, type MediaInfo } from '$lib/media';
	import { enhance } from '$app/forms';
	import { formatPrice } from '$lib/domain/money';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const imageOf = (product: (typeof data.products)[number]): MediaInfo | null =>
		product.imageId ? (data.media[product.imageId] ?? null) : null;
</script>

<svelte:head>
	<title>Produits — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-3">
	<div>
		<h1 class="font-display text-3xl">Produits</h1>
		<p class="mt-1 text-sm text-muted-foreground">
			Vos miels, leurs pots et leurs stocks. Les quantités se modifient directement ici.
		</p>
	</div>
	<Button href="/admin/produits/nouveau" class="h-10 rounded-full px-5">
		<Plus class="size-4" />
		Nouveau produit
	</Button>
</div>

{#if data.products.length === 0}
	<div class="mt-8 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
		<p class="text-sm text-muted-foreground">Aucun produit pour le moment.</p>
		<Button href="/admin/produits/nouveau" class="mt-4 h-10 rounded-full px-5">
			<Plus class="size-4" />
			Créer le premier miel
		</Button>
	</div>
{:else}
	<div class="mt-6 space-y-4">
		{#each data.products as product (product.id)}
			{@const image = imageOf(product)}
			<article class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft">
				<div class="flex flex-wrap items-start gap-4">
					{#if image}
						<img
							src={mediaSrc(image.filename, 640)}
							alt={image.alt}
							class="size-20 rounded-xl border border-border object-cover"
						/>
					{:else}
						<div class="flex size-20 items-center justify-center rounded-xl border border-dashed border-border text-[11px] text-muted-foreground">
							Sans photo
						</div>
					{/if}

					<div class="min-w-0 flex-1">
						<div class="flex flex-wrap items-center gap-2">
							<h2 class="font-display text-xl">{product.title}</h2>
							{#if product.active}
								<span class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200/70">
									En ligne
								</span>
							{:else}
								<span class="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-500 ring-1 ring-stone-200">
									Masqué
								</span>
							{/if}
						</div>
						<p class="mt-0.5 font-mono text-xs text-muted-foreground">/miels/{product.slug}</p>
					</div>

					<div class="flex items-center gap-2">
						{#if product.active}
							<a
								href={`/miels/${product.slug}`}
								target="_blank"
								class="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
								aria-label="Voir la page du produit"
							>
								<ExternalLink class="size-4" />
							</a>
						{/if}
						<Button
							href={`/admin/produits/${product.id}`}
							variant="outline"
							size="sm"
							class="h-9 rounded-full"
						>
							<Pencil class="size-4" />
							Modifier
						</Button>
						<form
							method="POST"
							action="?/delete"
							use:enhance
							onsubmit={(e) => {
								if (!confirm(`Supprimer définitivement « ${product.title} » ?`)) e.preventDefault();
							}}
						>
							<input type="hidden" name="id" value={product.id} />
							<button
								type="submit"
								class="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
								aria-label="Supprimer le produit"
							>
								<Trash2 class="size-4" />
							</button>
						</form>
					</div>
				</div>

				<div class="mt-4 divide-y divide-border/70 border-t border-border/70">
					{#each product.variants as variant (variant.id)}
						<div class="flex flex-wrap items-center justify-between gap-3 py-3">
							<div class="min-w-0">
								<p class="text-sm font-medium">{variant.label}</p>
								<p class="text-xs text-muted-foreground">
									{formatPrice(variant.priceCents)} · {variant.weightG} g à expédier
									{#if !variant.active}· <span class="text-amber-700">masqué</span>{/if}
								</p>
							</div>

							<div class="flex items-center gap-2">
								<form method="POST" action="?/adjustStock" use:enhance>
									<input type="hidden" name="variantId" value={variant.id} />
									<input type="hidden" name="delta" value="-1" />
									<button
										type="submit"
										class="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted disabled:opacity-40"
										disabled={variant.stock <= 0}
										aria-label="Retirer un pot"
									>
										<Minus class="size-4" />
									</button>
								</form>
								<span
									class="min-w-14 rounded-full px-3 py-1 text-center text-sm font-semibold {variant.stock <=
									0
										? 'bg-destructive/10 text-destructive'
										: variant.stock <= 5
											? 'bg-amber-100 text-amber-900'
											: 'bg-muted text-foreground'}"
								>
									{variant.stock}
								</span>
								<form method="POST" action="?/adjustStock" use:enhance>
									<input type="hidden" name="variantId" value={variant.id} />
									<input type="hidden" name="delta" value="1" />
									<button
										type="submit"
										class="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
										aria-label="Ajouter un pot"
									>
										<Plus class="size-4" />
									</button>
								</form>
							</div>
						</div>
					{/each}
				</div>
			</article>
		{/each}
	</div>
{/if}
