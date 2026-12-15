<script lang="ts">
	import { ImagePlus, Trash2, Upload } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { mediaSrc, MEDIA_ACCEPT } from '$lib/media';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Photos — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1 class="font-display text-3xl">Photos</h1>
<p class="mt-1 text-sm text-muted-foreground">
	La bibliothèque d’images du site. Les photos sont converties automatiquement pour le web.
</p>

{#if form?.error}
	<div class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
		{form.error}
	</div>
{/if}
{#if form?.uploaded}
	<div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
		Photo ajoutée à la bibliothèque.
	</div>
{/if}

<section class="mt-6 rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
	<h2 class="flex items-center gap-2 font-display text-xl">
		<ImagePlus class="size-5 text-primary" />
		Ajouter une photo
	</h2>
	<form
		method="POST"
		action="?/upload"
		enctype="multipart/form-data"
		class="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
		use:enhance
	>
		<div class="grid gap-2">
			<Label for="file">Fichier image</Label>
			<Input id="file" name="file" type="file" accept={MEDIA_ACCEPT} required />
		</div>
		<div class="grid gap-2">
			<Label for="alt">Description de l’image</Label>
			<Input
				id="alt"
				name="alt"
				required
				placeholder="Ex. Ruches au lever du jour"
			/>
		</div>
		<Button type="submit" class="h-10 rounded-full px-5">
			<Upload class="size-4" />
			Téléverser
		</Button>
	</form>
	<p class="mt-3 text-xs text-muted-foreground">
		JPEG, PNG, WebP ou AVIF · 15 Mo maximum. La description sert aux lecteurs d’écran et au
		référencement.
	</p>
</section>

{#if data.items.length === 0}
	<div class="mt-6 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
		Aucune photo pour le moment.
	</div>
{:else}
	<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.items as item (item.id)}
			<article class="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
				<img
					src={mediaSrc(item.filename, 640)}
					alt={item.alt}
					class="aspect-[4/3] w-full bg-muted object-cover"
					loading="lazy"
				/>
				<div class="space-y-3 p-4">
					<form method="POST" action="?/updateAlt" class="space-y-2" use:enhance>
						<input type="hidden" name="id" value={item.id} />
						<Label for={`alt-${item.id}`} class="text-xs text-muted-foreground">
							Description
						</Label>
						<Input id={`alt-${item.id}`} name="alt" value={item.alt} class="h-9 text-sm" />
						<div class="flex gap-2">
							<Button type="submit" variant="outline" size="sm" class="h-8 rounded-full">
								Enregistrer
							</Button>
						</div>
					</form>
					<div class="flex items-center justify-between border-t border-border/70 pt-3">
						<span class="text-xs text-muted-foreground">
							{#if item.used}
								Utilisée sur le site
							{:else}
								Non utilisée
							{/if}
						</span>
						<form
							method="POST"
							action="?/delete"
							use:enhance
							onsubmit={(e) => {
								if (!confirm('Supprimer cette photo ?')) e.preventDefault();
							}}
						>
							<input type="hidden" name="id" value={item.id} />
							<button
								type="submit"
								class="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
								disabled={item.used}
								title={item.used ? 'Image utilisée sur le site' : 'Supprimer la photo'}
							>
								<Trash2 class="size-3.5" />
								Supprimer
							</button>
						</form>
					</div>
				</div>
			</article>
		{/each}
	</div>
{/if}
