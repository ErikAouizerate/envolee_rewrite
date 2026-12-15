import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';

/** Sonde de santé utilisée par le HEALTHCHECK Docker et la supervision. */
export async function GET() {
	try {
		await getDb().execute(sql`select 1`);
		return json({ status: 'ok', database: 'ok' });
	} catch {
		return json({ status: 'degraded', database: 'error' }, { status: 503 });
	}
}
