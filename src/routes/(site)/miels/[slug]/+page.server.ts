import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getProductBySlug } from '$lib/server/catalog';
import { addLine } from '$lib/domain/cart';
import { readCart, writeCart } from '$lib/server/cart-cookie';
import { getMediaLookup } from '$lib/server/media';

export const load: PageServerLoad = async ({ params }) => {
	const product = await getProductBySlug(params.slug);
	if (!product) throw error(404, 'Ce miel n’existe pas ou n’est plus en vente.');

	const media = await getMediaLookup();
	return { product, media };
};

export const actions: Actions = {
	add: async ({ request, cookies }) => {
		const form = await request.formData();
		const variantId = Number(form.get('variantId'));
		const qty = Number(form.get('qty') ?? 1);

		if (!Number.isInteger(variantId) || variantId <= 0) {
			return fail(400, { message: 'Choisissez un pot.' });
		}
		if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
			return fail(400, { message: 'Quantité invalide.' });
		}

		const cart = readCart(cookies);
		const updated = addLine(cart, variantId, qty);
		writeCart(cookies, updated);

		return { added: true };
	}
};
