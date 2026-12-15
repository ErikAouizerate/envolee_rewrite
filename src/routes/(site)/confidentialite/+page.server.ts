import type { PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { legalPage } from '$lib/content/pages/legal';

export const load: PageServerLoad = async () => {
	const content = await getContent(legalPage);
	return { content };
};
