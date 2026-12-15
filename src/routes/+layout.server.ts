import type { LayoutServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { sitePage } from '$lib/content/pages/site';
import { readCart } from '$lib/server/cart-cookie';
import { totalQty } from '$lib/domain/cart';
import { serverEnv } from '$lib/server/env';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const site = await getContent(sitePage);
	return {
		site: {
			brandName: site.brandName || 'L’Envolée',
			tagline: site.tagline,
			contactEmail: site.contactEmail,
			phone: site.phone,
			location: site.location,
			footerNote: site.footerNote
		},
		siteUrl: serverEnv.appUrl,
		cartCount: totalQty(readCart(cookies))
	};
};
