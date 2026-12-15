import path from 'node:path';

import { serverEnv } from '$lib/server/env';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import { getSql, schema } from './index';

/**
 * Applique les migrations SQL présentes dans ./drizzle.
 * Appelé au démarrage du serveur (hook `init`) pour que `docker compose up`
 * suffise à mettre la base à niveau.
 */
export async function runMigrations(): Promise<void> {
	const folder = path.resolve(process.cwd(), serverEnv.migrationsDir);
	const db = drizzle(getSql(), { schema });
	await migrate(db, { migrationsFolder: folder });
}
