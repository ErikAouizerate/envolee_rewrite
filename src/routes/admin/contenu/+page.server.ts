import type { PageServerLoad } from './$types';
import { contentPages } from '$lib/content/pages';
import { getDb } from '$lib/server/db';
import { pages } from '$lib/server/db/schema';
import { PAGE_PATHS } from '$lib/content/paths';

export const load: PageServerLoad = async () => {
	const rows = await getDb()
		.select({ key: pages.key, updatedAt: pages.updatedAt })
		.from(pages);
	const updatedByKey = new Map(rows.map((row) => [row.key, row.updatedAt]));

	return {
		pages: contentPages.map((page) => ({
			key: page.key,
			label: page.label,
			description: page.description ?? '',
			updatedAt: updatedByKey.get(page.key) ?? null,
			path: PAGE_PATHS[page.key] ?? '/'
		}))
	};
};
