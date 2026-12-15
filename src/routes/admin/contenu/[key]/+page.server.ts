import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { findPage } from '$lib/content/pages';
import { getContent, parseFormDataToContent, saveContent } from '$lib/server/content';
import { listMedia } from '$lib/server/media';
import { listActiveProducts } from '$lib/server/catalog';
import { sitePage } from '$lib/content/pages/site';
import type { MediaInfo } from '$lib/media';

export const load: PageServerLoad = async ({ params }) => {
	const page = findPage(params.key);
	if (!page) throw error(404, 'Page inconnue.');

	const [content, media, products, site] = await Promise.all([
		getContent(page),
		listMedia(),
		listActiveProducts(),
		getContent(sitePage)
	]);

	const mediaLookup: Record<number, MediaInfo> = {};
	for (const item of media) mediaLookup[item.id] = item;

	return {
		page,
		content: content as Record<string, unknown>,
		media,
		mediaLookup,
		products,
		site
	};
};

export const actions: Actions = {
	save: async ({ params, request, locals }) => {
		const page = findPage(params.key);
		if (!page) throw error(404, 'Page inconnue.');

		const form = await request.formData();
		const raw = parseFormDataToContent(page, form);
		const result = await saveContent(page, raw, locals.user!.id);
		if (!result.ok) return fail(400, { errors: result.errors });

		return { saved: true };
	}
};
