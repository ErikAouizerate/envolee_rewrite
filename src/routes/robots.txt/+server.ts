import type { RequestHandler } from './$types';
import { serverEnv } from '$lib/server/env';

export const GET: RequestHandler = () => {
	const body = [
		'User-agent: *',
		'Allow: /',
		'Disallow: /admin',
		'Disallow: /api/',
		'Disallow: /panier',
		'Disallow: /commande',
		'',
		`Sitemap: ${serverEnv.appUrl}/sitemap.xml`,
		''
	].join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
