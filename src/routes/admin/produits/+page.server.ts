import type { Actions, PageServerLoad } from './$types';
import { adjustStock, deleteProduct, listProductsAdmin } from '$lib/server/catalog';
import { getMediaLookup } from '$lib/server/media';

export const load: PageServerLoad = async () => {
	const [products, media] = await Promise.all([listProductsAdmin(), getMediaLookup()]);
	return { products, media };
};

export const actions: Actions = {
	adjustStock: async ({ request }) => {
		const form = await request.formData();
		const variantId = Number(form.get('variantId'));
		const delta = Number(form.get('delta'));
		if (!Number.isInteger(variantId) || !Number.isInteger(delta)) return { ok: false };
		await adjustStock(variantId, delta);
		return { ok: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		if (!Number.isInteger(id)) return { ok: false };
		await deleteProduct(id);
		return { ok: true };
	}
};
