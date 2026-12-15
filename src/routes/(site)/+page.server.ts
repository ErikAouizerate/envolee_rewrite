import type { PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { getMediaLookup } from '$lib/server/media';
import { listActiveProducts } from '$lib/server/catalog';
import { homePage } from '$lib/content/pages/home';

export const load: PageServerLoad = async () => {
	const [content, media, products] = await Promise.all([
		getContent(homePage),
		getMediaLookup(),
		listActiveProducts()
	]);

	return { content, media, products };
};
