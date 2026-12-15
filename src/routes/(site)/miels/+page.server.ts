import type { PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { getMediaLookup } from '$lib/server/media';
import { listActiveProducts } from '$lib/server/catalog';
import { honeysPage } from '$lib/content/pages/honeys';

export const load: PageServerLoad = async () => {
	const [content, media, products] = await Promise.all([
		getContent(honeysPage),
		getMediaLookup(),
		listActiveProducts()
	]);

	return { content, media, products };
};
