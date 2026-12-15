import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type { Metadata } from 'sharp';
import { desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { media, pages, products } from '$lib/server/db/schema';
import { serverEnv } from '$lib/server/env';
import { MEDIA_SIZES, MAX_UPLOAD_BYTES, type MediaInfo } from '$lib/media';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export function mediaDir(): string {
	return path.resolve(process.cwd(), serverEnv.mediaDir);
}

export async function ensureMediaDir(): Promise<string> {
	const dir = mediaDir();
	await fs.mkdir(dir, { recursive: true });
	return dir;
}

export type UploadResult = { ok: true; media: MediaInfo } | { ok: false; error: string };

/**
 * Enregistre une image : conversion WebP + 3 tailles responsives,
 * nom de fichier généré (jamais le nom fourni par le navigateur).
 */
export async function saveUpload(file: File, alt: string): Promise<UploadResult> {
	if (!file || file.size === 0) return { ok: false, error: 'Aucun fichier reçu.' };
	if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: 'Image trop lourde (15 Mo maximum).' };
	// Certains navigateurs/clients envoient un type vide ou générique :
	// on laisse alors Sharp valider le contenu réel de l'image.
	const trustedMime = ALLOWED_MIME.has(file.type) || file.type === '' || file.type === 'application/octet-stream';
	if (!trustedMime) {
		return { ok: false, error: 'Format non supporté (JPEG, PNG, WebP ou AVIF).' };
	}

	const buffer = Buffer.from(await file.arrayBuffer());
	let meta: Metadata;
	try {
		meta = await sharp(buffer).metadata();
	} catch {
		return { ok: false, error: 'Fichier image illisible.' };
	}

	const filename = randomUUID();
	const dir = await ensureMediaDir();
	let largestWidth = 0;
	let largestHeight = 0;

	for (const size of MEDIA_SIZES) {
		const target = path.join(dir, `${filename}-${size}.webp`);
		const info = await sharp(buffer)
			.rotate()
			.resize({ width: size, withoutEnlargement: true })
			.webp({ quality: 78 })
			.toFile(target);
		if (size === MEDIA_SIZES[MEDIA_SIZES.length - 1]) {
			largestWidth = info.width;
			largestHeight = info.height;
		}
	}

	const sizeBytes = await totalSize(filename);
	const [row] = await getDb()
		.insert(media)
		.values({
			filename,
			mime: 'image/webp',
			width: largestWidth || meta.width || 0,
			height: largestHeight || meta.height || 0,
			sizeBytes,
			alt: alt.trim()
		})
		.returning();

	return { ok: true, media: toInfo(row) };
}

async function totalSize(filename: string): Promise<number> {
	const dir = mediaDir();
	let total = 0;
	for (const size of MEDIA_SIZES) {
		try {
			const stat = await fs.stat(path.join(dir, `${filename}-${size}.webp`));
			total += stat.size;
		} catch {
			/* taille absente : ignorée */
		}
	}
	return total;
}

function toInfo(row: typeof media.$inferSelect): MediaInfo {
	return {
		id: row.id,
		filename: row.filename,
		alt: row.alt,
		width: row.width,
		height: row.height
	};
}

export async function listMedia(): Promise<Array<MediaInfo & { createdAt: Date }>> {
	const rows = await getDb().select().from(media).orderBy(desc(media.createdAt));
	return rows.map((row) => ({ ...toInfo(row), createdAt: row.createdAt }));
}

export async function updateMediaAlt(id: number, alt: string): Promise<void> {
	await getDb().update(media).set({ alt: alt.trim() }).where(eq(media.id, id));
}

/** Supprime un média et ses fichiers. Refusé s'il est encore utilisé. */
export async function deleteMedia(id: number): Promise<{ ok: true } | { ok: false; error: string }> {
	const used = await isMediaUsed(id);
	if (used) return { ok: false, error: 'Cette image est utilisée sur le site : remplacez-la d’abord.' };

	const [row] = await getDb().select().from(media).where(eq(media.id, id)).limit(1);
	if (!row) return { ok: false, error: 'Image introuvable.' };

	const dir = mediaDir();
	for (const size of MEDIA_SIZES) {
		await fs.unlink(path.join(dir, `${row.filename}-${size}.webp`)).catch(() => {});
	}
	await getDb().delete(media).where(eq(media.id, id));
	return { ok: true };
}

/** Vrai si l'image est référencée par un produit, une page ou une commande. */
export async function isMediaUsed(id: number): Promise<boolean> {
	const db = getDb();
	const productUse = await db
		.select({ id: products.id })
		.from(products)
		.where(eq(products.imageId, id))
		.limit(1);
	if (productUse.length > 0) return true;

	const pageRows = await db
		.select({ key: pages.key })
		.from(pages)
		.where(sql`${pages.content}::text ~ ${`"${id}"`}`)
		.limit(1);
	return pageRows.length > 0;
}

export async function getMediaLookup(): Promise<Record<number, MediaInfo>> {
	const rows = await getDb().select().from(media);
	const map: Record<number, MediaInfo> = {};
	for (const row of rows) map[row.id] = toInfo(row);
	return map;
}

export async function getMediaByIds(ids: number[]): Promise<Record<number, MediaInfo>> {
	if (ids.length === 0) return {};
	const rows = await getDb().select().from(media).where(inArray(media.id, ids));
	const map: Record<number, MediaInfo> = {};
	for (const row of rows) map[row.id] = toInfo(row);
	return map;
}
