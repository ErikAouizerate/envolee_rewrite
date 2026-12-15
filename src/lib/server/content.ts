import { eq } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { pages } from '$lib/server/db/schema';
import {
	pageDefaults,
	validatePageContent,
	type FieldDef,
	type PageDef
} from '$lib/domain/content';

/** Type du contenu stocké en base, déduit du schéma déclaré dans $lib/content. */
export type FieldValue<F> = F extends { type: 'text' | 'textarea' | 'markdown' }
	? string
	: F extends { type: 'media' }
		? number | null
		: F extends { type: 'group'; fields: infer M }
			? { [K in keyof M]: FieldValue<M[K]> }
			: F extends { type: 'list'; of: infer I }
				? FieldValue<I>[]
				: never;

export type PageContent<P extends PageDef> = {
	[K in keyof P['fields']]: FieldValue<P['fields'][K]>;
};

/**
 * Lit le contenu éditorial d'une page, complété par les valeurs par défaut.
 * Ne lève jamais : si la base contient un contenu invalide on retombe sur les
 * valeurs par défaut pour ne jamais casser le site public.
 */
export async function getContent<P extends PageDef>(page: P): Promise<PageContent<P>> {
	try {
		const rows = await getDb()
			.select({ content: pages.content })
			.from(pages)
			.where(eq(pages.key, page.key))
			.limit(1);
		const validated = validatePageContent(page, rows[0]?.content ?? {});
		if (!validated.ok) {
			console.error(`[content] Contenu invalide pour « ${page.key} »`, validated.errors);
			return pageDefaults(page) as PageContent<P>;
		}
		return validated.data as PageContent<P>;
	} catch (error) {
		console.error(`[content] Lecture impossible pour « ${page.key} »`, error);
		return pageDefaults(page) as PageContent<P>;
	}
}

export async function saveContent(
	page: PageDef,
	raw: unknown,
	userId: number
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
	const validated = validatePageContent(page, raw);
	if (!validated.ok) return { ok: false, errors: validated.errors };

	const db = getDb();
	await db
		.insert(pages)
		.values({
			key: page.key,
			content: validated.data,
			updatedAt: new Date(),
			updatedBy: userId
		})
		.onConflictDoUpdate({
			target: pages.key,
			set: { content: validated.data, updatedAt: new Date(), updatedBy: userId }
		});
	return { ok: true };
}

/** Convertit un FormData en objet imbriqué selon le schéma de la page. */
export function parseFormDataToContent(page: PageDef, data: FormData): Record<string, unknown> {
	const read = (prefix: string, fields: Record<string, FieldDef>): Record<string, unknown> => {
		const out: Record<string, unknown> = {};
		for (const [key, def] of Object.entries(fields)) {
			const name = prefix ? `${prefix}.${key}` : key;
			if (def.type === 'group') {
				out[key] = read(name, def.fields);
			} else if (def.type === 'list') {
				const count = Number(data.get(`${name}.count`) ?? 0);
				const items: unknown[] = [];
				for (let i = 0; i < count; i++) {
					if (def.of.type === 'group') {
						items.push(read(`${name}.${i}`, def.of.fields));
					} else {
						items.push(String(data.get(`${name}.${i}`) ?? ''));
					}
				}
				out[key] = items;
			} else if (def.type === 'media') {
				const value = String(data.get(name) ?? '').trim();
				out[key] = value === '' ? null : Number(value);
			} else {
				out[key] = String(data.get(name) ?? '');
			}
		}
		return out;
	};
	return read('', page.fields);
}
