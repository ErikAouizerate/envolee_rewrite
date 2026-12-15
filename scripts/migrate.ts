/**
 * Applique les migrations SQL hors serveur (développement local ou CI).
 *   npm run db:migrate
 * En production, elles sont appliquées automatiquement au démarrage du conteneur.
 */
import path from 'node:path';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

const url = process.env.DATABASE_URL ?? 'postgres://envolee:envolee@localhost:5434/envolee';
const folder = path.resolve(process.cwd(), process.env.MIGRATIONS_DIR ?? './drizzle');

const sql = postgres(url, { max: 1, onnotice: () => {} });
await migrate(drizzle(sql), { migrationsFolder: folder });
console.info('✓ Migrations appliquées');
await sql.end();
