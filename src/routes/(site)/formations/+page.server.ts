import type { PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { getMediaLookup } from '$lib/server/media';
import { coursesPage } from '$lib/content/pages/courses';

export const load: PageServerLoad = async () => {
	const [content, media] = await Promise.all([getContent(coursesPage), getMediaLookup()]);
	return { content, media };
};
