import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	createSession,
	findUserByEmail,
	SESSION_COOKIE,
	sessionCookieOptions,
	verifyPassword
} from '$lib/server/auth';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(303, '/admin');
	return {};
};

export const actions: Actions = {
	login: async ({ request, cookies }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim().toLowerCase();
		const password = String(form.get('password') ?? '');

		const user = email ? await findUserByEmail(email) : null;
		if (!user || !verifyPassword(password, user.passwordHash)) {
			return fail(400, { error: 'Email ou mot de passe incorrect.', email });
		}

		const session = await createSession(user.id);
		cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
		throw redirect(303, '/admin');
	}
};
