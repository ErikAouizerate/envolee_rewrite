import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { redirect } from '@sveltejs/kit';
import { runMigrations } from '$lib/server/db/migrate';
import { ensureAdminUser, getUserFromSession, SESSION_COOKIE } from '$lib/server/auth';
import { serverEnv } from '$lib/server/env';

/**
 * Au démarrage du serveur : applique les migrations SQL puis crée le premier
 * compte administrateur si la base est vide (ADMIN_EMAIL / ADMIN_PASSWORD).
 */
export const init: ServerInit = async () => {
	if (serverEnv.runMigrations) {
		try {
			await runMigrations();
			console.info('[db] migrations à jour');
		} catch (error) {
			console.error('[db] échec des migrations', error);
		}
	}
	try {
		await ensureAdminUser();
	} catch (error) {
		console.error('[auth] initialisation impossible', error);
	}
};

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE);
	let user: App.Locals['user'] = null;
	if (token) {
		try {
			user = await getUserFromSession(token);
		} catch (error) {
			console.error('[auth] session illisible', error);
		}
	}
	event.locals.user = user;

	const path = event.url.pathname;
	if (path.startsWith('/admin') && path !== '/admin/login' && !event.locals.user) {
		throw redirect(303, '/admin/login');
	}

	return resolve(event);
};
