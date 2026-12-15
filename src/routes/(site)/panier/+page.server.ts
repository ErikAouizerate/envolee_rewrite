import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { readCart, writeCart } from '$lib/server/cart-cookie';
import { getShippingQuotes, resolveCart } from '$lib/server/orders';
import { removeLine, setLineQty } from '$lib/domain/cart';
import { listActiveProducts } from '$lib/server/catalog';

export const load: PageServerLoad = async ({ cookies }) => {
	const cart = readCart(cookies);
	const resolution = await resolveCart(cart);
	const [quotes, products] = await Promise.all([
		getShippingQuotes(resolution.totalWeightG),
		listActiveProducts()
	]);
	const mediaByProduct: Record<number, (typeof products)[number]['image']> = {};
	for (const product of products) mediaByProduct[product.id] = product.image;

	return {
		lines: resolution.lines,
		issues: resolution.issues,
		subtotalCents: resolution.subtotalCents,
		totalWeightG: resolution.totalWeightG,
		quotes,
		mediaByProduct
	};
};

export const actions: Actions = {
	update: async ({ request, cookies }) => {
		const form = await request.formData();
		const variantId = Number(form.get('variantId'));
		const qty = Number(form.get('qty'));
		if (!Number.isInteger(variantId) || !Number.isInteger(qty)) {
			return fail(400, { message: 'Panier invalide.' });
		}
		writeCart(cookies, setLineQty(readCart(cookies), variantId, qty));
		return { updated: true };
	},

	remove: async ({ request, cookies }) => {
		const form = await request.formData();
		const variantId = Number(form.get('variantId'));
		if (!Number.isInteger(variantId)) return fail(400, { message: 'Ligne introuvable.' });
		writeCart(cookies, removeLine(readCart(cookies), variantId));
		return { removed: true };
	}
};
