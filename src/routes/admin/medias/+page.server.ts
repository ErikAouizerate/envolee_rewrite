import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { deleteMedia, isMediaUsed, listMedia, saveUpload, updateMediaAlt } from '$lib/server/media';

export const load: PageServerLoad = async () => {
	const items = await listMedia();
	const withUsage = await Promise.all(
		items.map(async (item) => ({ ...item, used: await isMediaUsed(item.id) }))
	);
	return { items: withUsage };
};

export const actions: Actions = {
	upload: async ({ request }) => {
		const form = await request.formData();
		const file = form.get('file');
		const alt = String(form.get('alt') ?? '').trim();

		if (!(file instanceof File)) return fail(400, { error: 'Choisissez une image.' });
		if (!alt) return fail(400, { error: 'Décrivez l’image (texte alternatif) pour l’accessibilité.' });

		const result = await saveUpload(file, alt);
		if (!result.ok) return fail(400, { error: result.error });

		return { uploaded: true };
	},

	updateAlt: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		const alt = String(form.get('alt') ?? '').trim();
		if (!Number.isInteger(id) || !alt) return fail(400, { error: 'Texte alternatif obligatoire.' });
		await updateMediaAlt(id, alt);
		return { updated: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Image introuvable.' });
		const result = await deleteMedia(id);
		if (!result.ok) return fail(400, { error: result.error });
		return { deleted: true };
	}
};
