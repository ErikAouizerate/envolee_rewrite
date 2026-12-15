import type { PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { getMediaLookup } from '$lib/server/media';
import { farmingPage } from '$lib/content/pages/farming';

export const load: PageServerLoad = async () => {
	const [content, media] = await Promise.all([getContent(farmingPage), getMediaLookup()]);
	return { content, media };
};
