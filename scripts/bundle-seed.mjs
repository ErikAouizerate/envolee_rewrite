/**
 * Compile scripts/seed.ts en un fichier autonome (build/seed.mjs) pour pouvoir
 * amorcer une base vierge depuis l'image de production :
 *   docker compose exec app node build/seed.mjs
 * Les dépendances natives (sharp, postgres, drizzle-orm) restent externes et
 * sont résolues depuis node_modules.
 */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

await build({
	entryPoints: [path.join(root, 'scripts/seed.ts')],
	outfile: path.join(root, 'build/seed.mjs'),
	bundle: true,
	platform: 'node',
	format: 'esm',
	target: 'node24',
	packages: 'external',
	logLevel: 'warning'
});

console.info('✓ build/seed.mjs généré');
