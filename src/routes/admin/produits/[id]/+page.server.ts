import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listMedia } from '$lib/server/media';
import { getProductAdmin, updateProduct } from '$lib/server/catalog';
import { parseProductForm } from '$lib/server/admin-forms';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) throw error(404, 'Produit introuvable.');
	const product = await getProductAdmin(id);
	if (!product) throw error(404, 'Produit introuvable.');
	return { product, media: await listMedia() };
};

export const actions: Actions = {
	save: async ({ params, request }) => {
		const id = Number(params.id);
		if (!Number.isInteger(id)) throw error(404, 'Produit introuvable.');

		const parsed = parseProductForm(await request.formData());
		if (!parsed.ok) return fail(400, { errors: parsed.errors });

		const updated = await updateProduct(id, parsed.product, parsed.variants);
		if (!updated.ok) return fail(400, { errors: updated.errors });

		throw redirect(303, '/admin/produits');
	}
};
