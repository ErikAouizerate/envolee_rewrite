import type { RequestHandler } from './$types';
import { getDb } from '$lib/server/db';
import { pages } from '$lib/server/db/schema';
import { listActiveProducts } from '$lib/server/catalog';
import { serverEnv } from '$lib/server/env';
import { absoluteUrl } from '$lib/seo';

const STATIC_ENTRIES = [
	{ path: '/', keys: ['home', 'site'], changefreq: 'weekly', priority: '1.0' },
	{ path: '/miels', keys: ['honeys'], changefreq: 'weekly', priority: '0.9' },
	{ path: '/elevage', keys: ['farming'], changefreq: 'monthly', priority: '0.7' },
	{ path: '/formations', keys: ['courses'], changefreq: 'monthly', priority: '0.7' },
	{ path: '/contact', keys: ['contact'], changefreq: 'monthly', priority: '0.6' },
	{ path: '/mentions-legales', keys: ['legal'], changefreq: 'yearly', priority: '0.3' },
	{ path: '/cgv', keys: ['legal'], changefreq: 'yearly', priority: '0.3' },
	{ path: '/confidentialite', keys: ['legal'], changefreq: 'yearly', priority: '0.3' }
];

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function urlEntry(
	loc: string,
	options: { lastmod?: string; changefreq?: string; priority?: string }
): string {
	const lines = ['  <url>', `    <loc>${escapeXml(loc)}</loc>`];
	if (options.lastmod) lines.push(`    <lastmod>${escapeXml(options.lastmod)}</lastmod>`);
	if (options.changefreq) lines.push(`    <changefreq>${options.changefreq}</changefreq>`);
	if (options.priority) lines.push(`    <priority>${options.priority}</priority>`);
	lines.push('  </url>');
	return lines.join('\n');
}

export const GET: RequestHandler = async () => {
	const [products, pageRows] = await Promise.all([
		listActiveProducts(),
		getDb().select({ key: pages.key, updatedAt: pages.updatedAt }).from(pages)
	]);

	const pageDates = new Map(pageRows.map((row) => [row.key, row.updatedAt]));
	const latestDate = (keys: string[]): string | undefined => {
		const dates = keys
			.map((key) => pageDates.get(key))
			.filter((date): date is Date => date instanceof Date)
			.sort((a, b) => b.getTime() - a.getTime());
		return dates[0]?.toISOString();
	};

	const entries: string[] = [];

	for (const entry of STATIC_ENTRIES) {
		entries.push(
			urlEntry(absoluteUrl(serverEnv.appUrl, entry.path), {
				lastmod: latestDate(entry.keys),
				changefreq: entry.changefreq,
				priority: entry.priority
			})
		);
	}

	for (const product of products) {
		entries.push(
			urlEntry(absoluteUrl(serverEnv.appUrl, `/miels/${product.slug}`), {
				lastmod: product.updatedAt.toISOString(),
				changefreq: 'weekly',
				priority: '0.8'
			})
		);
	}

	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...entries,
		'</urlset>',
		''
	].join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
