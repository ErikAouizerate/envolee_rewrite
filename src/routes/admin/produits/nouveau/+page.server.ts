import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listMedia } from '$lib/server/media';
import { createProduct } from '$lib/server/catalog';
import { parseProductForm } from '$lib/server/admin-forms';

export const load: PageServerLoad = async () => {
	return { media: await listMedia() };
};

export const actions: Actions = {
	save: async ({ request }) => {
		const parsed = parseProductForm(await request.formData());
		if (!parsed.ok) return fail(400, { errors: parsed.errors });

		const created = await createProduct(parsed.product, parsed.variants);
		if (!created.ok) return fail(400, { errors: created.errors });

		throw redirect(303, '/admin/produits');
	}
};
