<script lang="ts">
	import { Save } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import FieldEditor from './FieldEditor.svelte';
	import PreviewFrame from './PreviewFrame.svelte';
	import ContentPreview from './ContentPreview.svelte';
	import { PAGE_PATHS } from '$lib/content/paths';
	import { untrack } from 'svelte';
	import type { PageDef } from '$lib/domain/content';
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
		page,
		content,
		media,
		mediaLookup,
		products,
		site
	}: {
		page: PageDef;
		content: Record<string, unknown>;
		media: Array<MediaInfo & { createdAt?: Date }>;
		mediaLookup: Record<number, MediaInfo>;
		products: PreviewProduct[];
		site: SiteContent;
	} = $props();

	// Brouillon local : les champs mettent à jour l'aperçu avant enregistrement.
	let draft = $state<Record<string, unknown>>(untrack(() => structuredClone(content)));

	const pagePath = $derived(PAGE_PATHS[page.key] ?? '/');

	// La page « identité du site » alimente elle-même son propre aperçu.
	const previewSite = $derived<SiteContent>(
		page.key === 'site'
			? {
					brandName: String(draft.brandName ?? ''),
					tagline: String(draft.tagline ?? ''),
					contactEmail: String(draft.contactEmail ?? ''),
					phone: String(draft.phone ?? ''),
					location: String(draft.location ?? ''),
					footerNote: String(draft.footerNote ?? '')
				}
			: site
	);
</script>

<div class="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-start">
	<form method="POST" action="?/save" class="space-y-5">
		{#each Object.entries(page.fields) as [key, field]}
			<div class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<FieldEditor
					name={key}
					{field}
					value={draft[key]}
					{media}
					onchange={(value) => (draft[key] = value)}
				/>
			</div>
		{/each}

		<div class="flex items-center justify-end gap-3">
			<Button href="/admin/contenu" variant="ghost" class="rounded-full">Annuler</Button>
			<Button type="submit" size="lg" class="h-11 rounded-full px-6">
				<Save class="size-4" />
				Enregistrer
			</Button>
		</div>
	</form>

	<aside class="xl:sticky xl:top-4">
		<PreviewFrame href={pagePath}>
			<ContentPreview
				pageKey={page.key}
				content={draft}
				media={mediaLookup}
				products={products}
				site={previewSite}
			/>
		</PreviewFrame>
	</aside>
</div>
