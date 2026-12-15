import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { serverEnv } from '$lib/server/env';

/**
 * Client unique mis en cache sur `globalThis` pour survivre au HMR de Vite
 * et ne jamais ouvrir plusieurs pools de connexions.
 */
type Sql = ReturnType<typeof postgres>;
type Database = ReturnType<typeof drizzle<typeof schema>>;

const cache = globalThis as unknown as {
	__envoleeSql?: Sql;
	__envoleeDb?: Database;
};

export function getSql(): Sql {
	if (!cache.__envoleeSql) {
		cache.__envoleeSql = postgres(serverEnv.databaseUrl, {
			max: 8,
			idle_timeout: 30,
			onnotice: () => {}
		});
	}
	return cache.__envoleeSql;
}

export function getDb(): Database {
	if (!cache.__envoleeDb) {
		cache.__envoleeDb = drizzle(getSql(), { schema });
	}
	return cache.__envoleeDb;
}

export { schema };
export type { Database };
