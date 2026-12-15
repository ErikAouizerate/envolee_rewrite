<script lang="ts">
	import { mediaSrc, type MediaInfo } from '$lib/media';
	import type { MediaSize } from '$lib/media';

	let {
		media,
		value = $bindable(''),
		onchange,
		name,
		id = name
	}: {
		media: Array<MediaInfo & { createdAt?: Date }>;
		value?: string;
		onchange?: (value: string) => void;
		name: string;
		id?: string;
	} = $props();

	const selected = $derived(media.find((m) => String(m.id) === value) ?? null);
	const thumbSize: MediaSize = 640;
</script>

<div class="flex items-start gap-4">
	{#if selected}
		<img
			src={mediaSrc(selected.filename, thumbSize)}
			alt={selected.alt}
			class="size-20 shrink-0 rounded-xl border border-border object-cover"
		/>
	{:else}
		<div
			class="flex size-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground"
		>
			Aucune
		</div>
	{/if}
	<div class="flex-1">
		<label class="sr-only" for={id}>Image</label>
		<select
			{id}
			{name}
			bind:value
			onchange={(event) => onchange?.(event.currentTarget.value)}
			class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
		>
			<option value="">Aucune image</option>
			{#each media as item (item.id)}
				<option value={String(item.id)}>
					{item.alt || `Image #${item.id}`}
				</option>
			{/each}
		</select>
		<p class="mt-1.5 text-xs text-muted-foreground">
			Choisissez une photo dans la bibliothèque.
			<a class="text-primary underline underline-offset-2" href="/admin/medias">Ajouter une photo</a>
		</p>
	</div>
</div>
