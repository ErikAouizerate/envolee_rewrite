<script lang="ts">
	import { Plus, Save, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import MediaSelect from './MediaSelect.svelte';
	import PreviewFrame from './PreviewFrame.svelte';
	import ProductPreview from './ProductPreview.svelte';
	import { slugify } from '$lib/domain/slug';
	import { ACCENTS, ACCENT_ORDER } from '$lib/design/accents';
	import { parsePriceToCents, priceToInput } from '$lib/domain/money';
	import { untrack } from 'svelte';
	import type { MediaInfo } from '$lib/media';

	type ProductField = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent: string | null;
		imageId: number | null;
		active: boolean;
		position: number;
		variants: Array<{
			id: number;
			label: string;
			priceCents: number;
			stock: number;
			weightG: number;
			sku: string | null;
			active: boolean;
		}>;
	};

	type VariantField = {
		id?: number;
		label: string;
		price: string;
		stock: string;
		weight: string;
		sku: string;
		active: boolean;
	};

	let {
		product = null,
		media,
		submitLabel = 'Enregistrer'
	}: {
		product?: ProductField | null;
		media: Array<MediaInfo & { createdAt?: Date }>;
		submitLabel?: string;
	} = $props();

	const initial = untrack(() => product);

	let title = $state(initial?.title ?? '');
	let slug = $state(initial?.slug ?? '');
	let slugTouched = $state(Boolean(initial));
	let description = $state(initial?.description ?? '');
	let accent = $state(initial?.accent ?? '');
	let imageId = $state<string>(initial?.imageId ? String(initial.imageId) : '');
	let active = $state(initial?.active ?? true);
	let position = $state(initial?.position ?? 0);

	let variants = $state<VariantField[]>(
		initial?.variants?.length
			? initial.variants.map((v) => ({
					id: v.id,
					label: v.label,
					price: priceToInput(v.priceCents),
					stock: String(v.stock),
					weight: String(v.weightG),
					sku: v.sku ?? '',
					active: v.active
				}))
			: [{ label: 'Pot de 250 g', price: '', stock: '10', weight: '400', sku: '', active: true }]
	);

	function onTitleInput() {
		if (!slugTouched) slug = slugify(title);
	}

	function addVariant() {
		variants.push({ label: '', price: '', stock: '0', weight: '', sku: '', active: true });
	}

	const mediaLookup = $derived(
		Object.fromEntries(media.map((item) => [item.id, item])) as Record<number, MediaInfo>
	);

	const previewProduct = $derived({
		id: initial?.id ?? 0,
		slug: slug || 'nouveau-miel',
		title,
		description,
		accent: accent || null,
		image: imageId ? (mediaLookup[Number(imageId)] ?? null) : null,
		active,
		variants: variants.map((variant, i) => ({
			id: variant.id ?? -(i + 1),
			label: variant.label || `Pot ${i + 1}`,
			priceCents: parsePriceToCents(variant.price) ?? 0,
			stock: Number(variant.stock) || 0,
			active: variant.active
		}))
	});
</script>

<div class="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-start">
<form method="POST" class="space-y-6">
	<input type="hidden" name="variantCount" value={variants.length} />

	<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
		<h2 class="font-display text-xl">Le produit</h2>
		<div class="mt-4 grid gap-4">
			<div class="grid gap-2">
				<Label for="title">Nom du miel</Label>
				<Input id="title" name="title" required bind:value={title} oninput={onTitleInput} />
			</div>
			<div class="grid gap-2">
				<Label for="slug">Lien de la page</Label>
				<div class="flex items-center gap-2">
					<span class="text-sm text-muted-foreground">/miels/</span>
					<Input
						id="slug"
						name="slug"
						required
						bind:value={slug}
						oninput={() => (slugTouched = true)}
					/>
				</div>
			</div>
			<div class="grid gap-2">
				<Label for="description">Description</Label>
				<Textarea id="description" name="description" rows={5} bind:value={description} />
				<p class="text-xs text-muted-foreground">
					Le Markdown simple (**gras**, ## titre, [lien](url)) est accepté.
				</p>
			</div>
			<div class="grid gap-4 sm:grid-cols-2">
				<div class="grid gap-2">
					<Label for="accent">Couleur de l’étiquette</Label>
					<select
						id="accent"
						name="accent"
						bind:value={accent}
						class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
					>
						<option value="">Aucune (miel par défaut)</option>
						{#each ACCENT_ORDER as key (key)}
							<option value={key}>{ACCENTS[key].label}</option>
						{/each}
					</select>
					<p class="text-xs text-muted-foreground">
						Utilisée pour la tache d’aquarelle et le gribouillis de la fiche produit.
					</p>
				</div>
				<div class="grid gap-2">
					<Label>Photo</Label>
					<MediaSelect {media} name="imageId" bind:value={imageId} />
				</div>
			</div>
			<div class="grid gap-4 sm:grid-cols-2">
				<label class="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm">
					<input type="checkbox" name="active" bind:checked={active} class="size-4 accent-[var(--primary)]" />
					<span>Visible sur le site</span>
				</label>
				<div class="grid gap-2">
					<Label for="position">Ordre d’affichage</Label>
					<Input id="position" name="position" type="number" bind:value={position} />
				</div>
			</div>
		</div>
	</section>

	<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
		<div class="flex items-center justify-between gap-3">
			<div>
				<h2 class="font-display text-xl">Pots et tarifs</h2>
				<p class="mt-0.5 text-xs text-muted-foreground">
					Un pot = une ligne. Le poids d’expédition inclut le pot et l’emballage.
				</p>
			</div>
			<Button type="button" variant="outline" size="sm" class="rounded-full" onclick={addVariant}>
				<Plus class="size-4" />
				Ajouter
			</Button>
		</div>

		<div class="mt-4 space-y-3">
			{#each variants as variant, i (i)}
				<div class="rounded-xl border border-border bg-background/70 p-4">
					{#if variant.id}
						<input type="hidden" name={`variants.${i}.id`} value={variant.id} />
					{/if}
					<div class="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end">
						<div class="grid gap-1.5">
							<Label for={`variant-label-${i}`}>Libellé</Label>
							<Input
								id={`variant-label-${i}`}
								name={`variants.${i}.label`}
								bind:value={variant.label}
								placeholder="Pot de 250 g"
							/>
						</div>
						<div class="grid gap-1.5">
							<Label for={`variant-price-${i}`}>Prix (€)</Label>
							<Input
								id={`variant-price-${i}`}
								name={`variants.${i}.price`}
								inputmode="decimal"
								bind:value={variant.price}
								placeholder="7.50"
							/>
						</div>
						<div class="grid gap-1.5">
							<Label for={`variant-weight-${i}`}>Poids (g)</Label>
							<Input
								id={`variant-weight-${i}`}
								name={`variants.${i}.weight`}
								inputmode="numeric"
								bind:value={variant.weight}
								placeholder="400"
							/>
						</div>
						<div class="grid gap-1.5">
							<Label for={`variant-stock-${i}`}>Stock</Label>
							<Input
								id={`variant-stock-${i}`}
								name={`variants.${i}.stock`}
								inputmode="numeric"
								bind:value={variant.stock}
							/>
						</div>
						<button
							type="button"
							class="mb-0.5 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
							onclick={() => variants.splice(i, 1)}
							disabled={variants.length <= 1}
							aria-label="Retirer ce pot"
						>
							<Trash2 class="size-4" />
						</button>
					</div>
					<div class="mt-3 flex flex-wrap items-center gap-4">
						<label class="flex items-center gap-2 text-xs text-muted-foreground">
							<input
								type="checkbox"
								name={`variants.${i}.active`}
								bind:checked={variant.active}
								class="size-3.5 accent-[var(--primary)]"
							/>
							Proposé à la vente
						</label>
						<div class="flex items-center gap-2">
							<Label for={`variant-sku-${i}`} class="text-xs text-muted-foreground">Référence</Label>
							<Input
								id={`variant-sku-${i}`}
								name={`variants.${i}.sku`}
								bind:value={variant.sku}
								class="h-8 w-36 text-xs"
								placeholder="optionnel"
							/>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<div class="flex items-center justify-end gap-3">
		<Button href="/admin/produits" variant="ghost" class="rounded-full">Annuler</Button>
		<Button type="submit" size="lg" class="h-11 rounded-full px-6">
			<Save class="size-4" />
			{submitLabel}
		</Button>
	</div>
</form>

<aside class="xl:sticky xl:top-4">
	<PreviewFrame title="Aperçu du produit">
		<ProductPreview product={previewProduct} />
	</PreviewFrame>
</aside>
</div>
