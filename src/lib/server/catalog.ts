import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { serverEnv } from '$lib/server/env';
import { media, productVariants, products, shippingRates, shippingServices } from '$lib/server/db/schema';
import type { ShippingService } from '$lib/domain/shipping';

export type Variant = typeof productVariants.$inferSelect;
export type Product = typeof products.$inferSelect;

export type ProductWithVariants = Product & {
	image: { id: number; filename: string; alt: string; width: number; height: number } | null;
	variants: Variant[];
};

/* ------------------------------------------------------------------ */
/* Catalogue public                                                    */
/* ------------------------------------------------------------------ */

export async function listActiveProducts(): Promise<ProductWithVariants[]> {
	const db = getDb();
	const rows = await db
		.select({
			product: products,
			imageId: media.id,
			imageFilename: media.filename,
			imageAlt: media.alt,
			imageWidth: media.width,
			imageHeight: media.height
		})
		.from(products)
		.leftJoin(media, eq(products.imageId, media.id))
		.where(eq(products.active, true))
		.orderBy(asc(products.position), asc(products.id));

	if (rows.length === 0) return [];

	const variantRows = await db
		.select()
		.from(productVariants)
		.where(
			and(
				eq(productVariants.active, true),
				inArray(
					productVariants.productId,
					rows.map((r) => r.product.id)
				)
			)
		)
		.orderBy(asc(productVariants.position), asc(productVariants.id));

	const byProduct = new Map<number, Variant[]>();
	for (const variant of variantRows) {
		const list = byProduct.get(variant.productId) ?? [];
		list.push(variant);
		byProduct.set(variant.productId, list);
	}

	return rows.map((row) => ({
		...row.product,
		image: row.imageId
			? {
					id: row.imageId,
					filename: row.imageFilename!,
					alt: row.imageAlt ?? '',
					width: row.imageWidth ?? 0,
					height: row.imageHeight ?? 0
				}
			: null,
		variants: byProduct.get(row.product.id) ?? []
	}));
}

export async function getProductBySlug(slug: string): Promise<ProductWithVariants | null> {
	const all = await listActiveProducts();
	return all.find((p) => p.slug === slug) ?? null;
}

/* ------------------------------------------------------------------ */
/* Administration : produits                                           */
/* ------------------------------------------------------------------ */

export async function listProductsAdmin(): Promise<ProductWithVariants[]> {
	const db = getDb();
	const rows = await db
		.select({
			product: products,
			imageId: media.id,
			imageFilename: media.filename,
			imageAlt: media.alt,
			imageWidth: media.width,
			imageHeight: media.height
		})
		.from(products)
		.leftJoin(media, eq(products.imageId, media.id))
		.orderBy(asc(products.position), asc(products.id));

	const variantRows = await db
		.select()
		.from(productVariants)
		.orderBy(asc(productVariants.position), asc(productVariants.id));
	const byProduct = new Map<number, Variant[]>();
	for (const variant of variantRows) {
		const list = byProduct.get(variant.productId) ?? [];
		list.push(variant);
		byProduct.set(variant.productId, list);
	}

	return rows.map((row) => ({
		...row.product,
		image: row.imageId
			? {
					id: row.imageId,
					filename: row.imageFilename!,
					alt: row.imageAlt ?? '',
					width: row.imageWidth ?? 0,
					height: row.imageHeight ?? 0
				}
			: null,
		variants: byProduct.get(row.product.id) ?? []
	}));
}

export async function getProductAdmin(id: number): Promise<ProductWithVariants | null> {
	const rows = await listProductsAdmin();
	return rows.find((p) => p.id === id) ?? null;
}

export type ProductInput = {
	slug: string;
	title: string;
	description: string;
	accent: string | null;
	imageId: number | null;
	active: boolean;
	position: number;
};

export type VariantInput = {
	id?: number;
	label: string;
	priceCents: number;
	stock: number;
	weightG: number;
	sku: string | null;
	position: number;
	active: boolean;
};

export async function createProduct(
	data: ProductInput,
	variants: VariantInput[]
): Promise<{ ok: true; id: number } | { ok: false; errors: string[] }> {
	const errors: string[] = [];
	if (!data.slug) errors.push('Le slug est obligatoire.');
	if (!data.title) errors.push('Le titre est obligatoire.');
	if (variants.length === 0) errors.push('Ajoutez au moins une variante (poids et prix).');
	for (const v of variants) {
		if (!v.label) errors.push('Chaque variante doit avoir un libellé.');
		if (v.priceCents < 0) errors.push('Prix négatif.');
		if (v.weightG <= 0) errors.push('Le poids doit être supérieur à 0.');
	}
	if (errors.length > 0) return { ok: false, errors };

	const db = getDb();
	try {
		return await db.transaction(async (tx) => {
			const [product] = await tx.insert(products).values(data).returning();
			await tx
				.insert(productVariants)
				.values(variants.map((v, i) => ({ ...v, productId: product.id, position: i })));
			return { ok: true as const, id: product.id };
		});
	} catch (error) {
		if (isUniqueViolation(error)) return { ok: false, errors: ['Ce slug est déjà utilisé.'] };
		throw error;
	}
}

export async function updateProduct(
	id: number,
	data: ProductInput,
	variants: VariantInput[]
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
	const errors: string[] = [];
	if (!data.slug) errors.push('Le slug est obligatoire.');
	if (!data.title) errors.push('Le titre est obligatoire.');
	if (variants.length === 0) errors.push('Ajoutez au moins une variante (poids et prix).');
	if (errors.length > 0) return { ok: false, errors };

	const db = getDb();
	try {
		return await db.transaction(async (tx) => {
			const existing = await tx
				.select()
				.from(productVariants)
				.where(eq(productVariants.productId, id));

			const keepIds = new Set(variants.filter((v) => v.id).map((v) => v.id!));
			const toDelete = existing.filter((e) => !keepIds.has(e.id)).map((e) => e.id);
			if (toDelete.length > 0) {
				await tx.delete(productVariants).where(inArray(productVariants.id, toDelete));
			}

			for (const [i, variant] of variants.entries()) {
				const { id: variantId, ...values } = variant;
				if (variantId) {
					await tx
						.update(productVariants)
						.set({ ...values, position: i })
						.where(eq(productVariants.id, variantId));
				} else {
					await tx
						.insert(productVariants)
						.values({ ...values, productId: id, position: i });
				}
			}

			await tx
				.update(products)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(products.id, id));

			return { ok: true as const };
		});
	} catch (error) {
		if (isUniqueViolation(error)) return { ok: false, errors: ['Ce slug est déjà utilisé.'] };
		throw error;
	}
}

export async function deleteProduct(id: number): Promise<void> {
	await getDb().delete(products).where(eq(products.id, id));
}

function isUniqueViolation(error: unknown): boolean {
	return (
		typeof error === 'object' &&
		error !== null &&
		'code' in error &&
		(error as { code?: string }).code === '23505'
	);
}

/* ------------------------------------------------------------------ */
/* Stock                                                               */
/* ------------------------------------------------------------------ */

/** Ajoute (ou retire) une quantité de stock. Ne descend jamais sous 0. */
export async function adjustStock(variantId: number, delta: number): Promise<number> {
	const [row] = await getDb()
		.update(productVariants)
		.set({ stock: sql`GREATEST(0, ${productVariants.stock} + ${delta})` })
		.where(eq(productVariants.id, variantId))
		.returning({ stock: productVariants.stock });
	return row?.stock ?? 0;
}

export async function setStock(variantId: number, stock: number): Promise<number> {
	const [row] = await getDb()
		.update(productVariants)
		.set({ stock: Math.max(0, Math.floor(stock)) })
		.where(eq(productVariants.id, variantId))
		.returning({ stock: productVariants.stock });
	return row?.stock ?? 0;
}

export async function listLowStock(threshold?: number): Promise<
	Array<{ variantId: number; label: string; productTitle: string; productSlug: string; stock: number }>
> {
	const limit = threshold ?? serverEnv.lowStockThreshold;
	const rows = await getDb()
		.select({
			variantId: productVariants.id,
			label: productVariants.label,
			productTitle: products.title,
			productSlug: products.slug,
			stock: productVariants.stock
		})
		.from(productVariants)
		.innerJoin(products, eq(productVariants.productId, products.id))
		.where(and(eq(productVariants.active, true), sql`${productVariants.stock} <= ${limit}`))
		.orderBy(asc(productVariants.stock));
	return rows;
}

/* ------------------------------------------------------------------ */
/* Livraison                                                           */
/* ------------------------------------------------------------------ */

export async function listShippingServices(includeInactive = false): Promise<ShippingService[]> {
	const db = getDb();
	const serviceRows = await db
		.select()
		.from(shippingServices)
		.orderBy(asc(shippingServices.position), asc(shippingServices.id));
	const rateRows = await db
		.select()
		.from(shippingRates)
		.orderBy(asc(shippingRates.minWeightG));

	return serviceRows
		.filter((s) => includeInactive || s.active)
		.map((s) => ({
			id: s.id,
			carrierId: s.carrierId,
			serviceId: s.serviceId,
			label: s.label,
			description: s.description,
			active: s.active,
			position: s.position,
			rates: rateRows
				.filter((r) => r.servicePk === s.id)
				.map((r) => ({
					minWeightG: r.minWeightG,
					maxWeightG: r.maxWeightG,
					priceCents: r.priceCents
				}))
		}));
}

export async function upsertShippingService(input: {
	id?: number;
	carrierId: string;
	serviceId: string;
	label: string;
	description: string;
	active: boolean;
	position: number;
	rates: Array<{ minWeightG: number; maxWeightG: number; priceCents: number }>;
}): Promise<{ ok: true; id: number } | { ok: false; errors: string[] }> {
	const db = getDb();
	return db.transaction(async (tx) => {
		let id = input.id;
		const values = {
			carrierId: input.carrierId,
			serviceId: input.serviceId,
			label: input.label,
			description: input.description,
			active: input.active,
			position: input.position
		};
		if (id) {
			await tx.update(shippingServices).set(values).where(eq(shippingServices.id, id));
			await tx.delete(shippingRates).where(eq(shippingRates.servicePk, id));
		} else {
			const [created] = await tx.insert(shippingServices).values(values).returning();
			id = created.id;
		}
		if (input.rates.length > 0) {
			await tx.insert(shippingRates).values(
				input.rates.map((rate) => ({
					servicePk: id!,
					minWeightG: rate.minWeightG,
					maxWeightG: rate.maxWeightG,
					priceCents: rate.priceCents
				}))
			);
		}
		return { ok: true as const, id: id! };
	});
}

export async function deleteShippingService(id: number): Promise<void> {
	await getDb().delete(shippingServices).where(eq(shippingServices.id, id));
}

/* ------------------------------------------------------------------ */
/* Commandes (lecture admin)                                           */
/* ------------------------------------------------------------------ */

export { desc };
