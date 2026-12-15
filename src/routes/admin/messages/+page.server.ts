import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { deleteContactMessage, listContactMessages, markMessageRead } from '$lib/server/contact';

export const load: PageServerLoad = async () => {
	return { messages: await listContactMessages() };
};

export const actions: Actions = {
	toggleRead: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		const read = form.get('read') === 'true';
		if (!Number.isInteger(id)) return fail(400, { error: 'Message introuvable.' });
		await markMessageRead(id, read);
		return { updated: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Message introuvable.' });
		await deleteContactMessage(id);
		return { deleted: true };
	}
};
