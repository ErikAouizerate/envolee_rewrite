import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { getContent } from '$lib/server/content';
import { getMediaLookup } from '$lib/server/media';
import { contactPage } from '$lib/content/pages/contact';
import { saveContactMessage } from '$lib/server/contact';
import { notifyContactMessage } from '$lib/server/notify';

const messageSchema = z.object({
	name: z.string().trim().min(2, 'Indiquez votre nom.').max(120),
	email: z.string().trim().email('Adresse email invalide.'),
	message: z.string().trim().min(10, 'Votre message est un peu court.').max(2000)
});

export const load: PageServerLoad = async () => {
	const [content, media] = await Promise.all([getContent(contactPage), getMediaLookup()]);
	return { content, media };
};

export const actions: Actions = {
	send: async ({ request }) => {
		const raw = Object.fromEntries(await request.formData());
		const parsed = messageSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, {
				errors: parsed.error.issues.map((issue) => issue.message),
				values: raw as Record<string, string>
			});
		}
		await saveContactMessage(parsed.data);
		await notifyContactMessage(parsed.data);
		return { sent: true };
	}
};
