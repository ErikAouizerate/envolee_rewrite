import { randomBytes } from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import {
	contactMessages,
	orderItems,
	orders,
	productVariants,
	products,
	type ShippingAddress
} from '$lib/server/db/schema';
import type { Cart, ResolvedLine } from '$lib/domain/cart';
import { computeSubtotalCents, computeTotalWeightG } from '$lib/domain/cart';
import { findQuote, quoteAll, type ShippingQuote } from '$lib/domain/shipping';
import { orderNumber, type OrderStatus } from '$lib/domain/orders';
import { listShippingServices } from '$lib/server/catalog';
import { getPaymentProviderById } from '$lib/server/payments';

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type OrderWithItems = { order: Order; items: OrderItem[] };

/* ------------------------------------------------------------------ */
/* Résolution du panier (toujours depuis la base)                      */
/* ------------------------------------------------------------------ */

export type CartResolution = {
	lines: ResolvedLine[];
	issues: string[];
	subtotalCents: number;
	totalWeightG: number;
};

export async function resolveCart(cart: Cart): Promise<CartResolution> {
	const ids = [...new Set(cart.map((l) => l.variantId))];
	if (ids.length === 0) {
		return { lines: [], issues: [], subtotalCents: 0, totalWeightG: 0 };
	}

	const rows = await getDb()
		.select({
			variantId: productVariants.id,
			productId: products.id,
			productSlug: products.slug,
			productTitle: products.title,
			variantLabel: productVariants.label,
			unitPriceCents: productVariants.priceCents,
			weightG: productVariants.weightG,
			stock: productVariants.stock,
			active: sql<boolean>`${productVariants.active} and ${products.active}`
		})
		.from(productVariants)
		.innerJoin(products, eq(productVariants.productId, products.id))
		.where(inArray(productVariants.id, ids));

	const byId = new Map(rows.map((row) => [row.variantId, row]));
	const lines: ResolvedLine[] = [];
	const issues: string[] = [];

	for (const line of cart) {
		const row = byId.get(line.variantId);
		if (!row || !row.active) {
			issues.push('Un produit de votre panier n’est plus disponible.');
			continue;
		}
		if (row.stock <= 0) {
			issues.push(`${row.productTitle} — ${row.variantLabel} est en rupture de stock.`);
			continue;
		}
		const qty = Math.min(line.qty, row.stock, 20);
		if (line.qty > row.stock) {
			issues.push(
				`${row.productTitle} — ${row.variantLabel} : il ne reste que ${row.stock} pièce(s), quantité ajustée.`
			);
		}
		lines.push({ ...row, qty });
	}

	return {
		lines,
		issues,
		subtotalCents: computeSubtotalCents(lines),
		totalWeightG: computeTotalWeightG(lines)
	};
}

export async function getShippingQuotes(weightG: number): Promise<ShippingQuote[]> {
	if (weightG <= 0) return [];
	const services = await listShippingServices();
	return quoteAll(services, weightG);
}

/* ------------------------------------------------------------------ */
/* Création de commande                                                */
/* ------------------------------------------------------------------ */

export type CreateOrderInput = {
	cart: Cart;
	email: string;
	customerName: string;
	address: ShippingAddress;
	serviceId: string;
	note?: string;
	paymentProvider: string;
};

export type CreateOrderResult =
	| { ok: true; order: Order; items: OrderItem[] }
	| { ok: false; errors: string[] };

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
	const resolution = await resolveCart(input.cart);
	if (resolution.lines.length === 0) {
		return { ok: false, errors: ['Votre panier est vide.'] };
	}

	const services = await listShippingServices();
	const quote = findQuote(services, resolution.totalWeightG, input.serviceId);
	if (!quote) {
		return { ok: false, errors: ['Mode de livraison indisponible pour ce panier.'] };
	}

	const totalCents = resolution.subtotalCents + quote.priceCents;
	const db = getDb();

	return db.transaction(async (tx) => {
		const [order] = await tx
			.insert(orders)
			.values({
				publicToken: randomBytes(16).toString('hex'),
				status: 'pending_payment',
				email: input.email.trim().toLowerCase(),
				customerName: input.customerName.trim(),
				shippingAddress: input.address,
				carrierId: quote.carrierId,
				serviceId: quote.serviceId,
				serviceLabel: quote.label,
				shippingCents: quote.priceCents,
				subtotalCents: resolution.subtotalCents,
				totalCents,
				paymentProvider: input.paymentProvider,
				customerNote: input.note?.trim() || null
			})
			.returning();

		const items = await tx
			.insert(orderItems)
			.values(
				resolution.lines.map((line) => ({
					orderId: order.id,
					variantId: line.variantId,
					productTitle: line.productTitle,
					variantLabel: line.variantLabel,
					unitPriceCents: line.unitPriceCents,
					qty: line.qty,
					weightG: line.weightG
				}))
			)
			.returning();

		return { ok: true as const, order, items };
	});
}

/** Enregistre la référence de paiement (session Stripe, etc.). */
export async function setOrderPaymentRef(orderId: number, paymentRef: string): Promise<void> {
	await getDb()
		.update(orders)
		.set({ paymentRef, updatedAt: new Date() })
		.where(eq(orders.id, orderId));
}

/* ------------------------------------------------------------------ */
/* Transitions de statut                                               */
/* ------------------------------------------------------------------ */

export type MarkPaidResult = {
	alreadyPaid: boolean;
	insufficient: Array<{ productTitle: string; variantLabel: string; qty: number }>;
};

/**
 * Passe une commande en « payée » et décrémente le stock de façon atomique.
 * Idempotent : si le webhook est rejoué, rien n'est refait.
 */
export async function markOrderPaid(
	orderId: number,
	providerRef: string,
	amountCents?: number | null
): Promise<MarkPaidResult | null> {
	const db = getDb();
	return db.transaction(async (tx) => {
		const [order] = await tx
			.select()
			.from(orders)
			.where(eq(orders.id, orderId))
			.limit(1)
			.for('update');
		if (!order) return null;
		if (order.status !== 'pending_payment') {
			return { alreadyPaid: true, insufficient: [] };
		}

		const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
		const insufficient: MarkPaidResult['insufficient'] = [];

		for (const item of items) {
			if (!item.variantId) continue;
			const updated = await tx
				.update(productVariants)
				.set({ stock: sql`${productVariants.stock} - ${item.qty}` })
				.where(
					and(
						eq(productVariants.id, item.variantId),
						sql`${productVariants.stock} >= ${item.qty}`
					)
				)
				.returning({ id: productVariants.id });
			if (updated.length === 0) {
				insufficient.push({
					productTitle: item.productTitle,
					variantLabel: item.variantLabel,
					qty: item.qty
				});
			}
		}

		const note = insufficient.length
			? `Stock insuffisant à l’expédition : ${insufficient
					.map((i) => `${i.productTitle} ${i.variantLabel} ×${i.qty}`)
					.join(', ')}`
			: order.internalNote;

		await tx
			.update(orders)
			.set({
				status: 'paid',
				paidAt: new Date(),
				updatedAt: new Date(),
				paymentRef: providerRef || order.paymentRef,
				internalNote: note,
				...(amountCents != null && amountCents !== order.totalCents
					? {
							internalNote: `Montant encaissé (${amountCents}) différent du total (${order.totalCents}).`
						}
					: {})
			})
			.where(eq(orders.id, orderId));

		return { alreadyPaid: false, insufficient };
	});
}

export async function markOrderShipped(
	orderId: number,
	trackingNumber: string | null,
	trackingUrl: string | null
): Promise<{ ok: boolean }> {
	const [row] = await getDb()
		.update(orders)
		.set({
			status: 'shipped',
			shippedAt: new Date(),
			updatedAt: new Date(),
			trackingNumber: trackingNumber?.trim() || null,
			trackingUrl: trackingUrl?.trim() || null
		})
		.where(and(eq(orders.id, orderId), eq(orders.status, 'paid')))
		.returning({ id: orders.id });
	return { ok: Boolean(row) };
}

export async function cancelPendingOrder(orderId: number): Promise<{ ok: boolean }> {
	const [row] = await getDb()
		.update(orders)
		.set({ status: 'cancelled', updatedAt: new Date() })
		.where(and(eq(orders.id, orderId), eq(orders.status, 'pending_payment')))
		.returning({ id: orders.id });
	return { ok: Boolean(row) };
}

export async function refundOrder(
	orderId: number
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
	const db = getDb();
	const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
	if (!order) return { ok: false, errors: ['Commande introuvable.'] };
	if (!['paid', 'shipped'].includes(order.status)) {
		return { ok: false, errors: ['Seule une commande payée peut être remboursée.'] };
	}

	const provider = getPaymentProviderById(order.paymentProvider);
	if (provider && order.paymentRef) {
		await provider.refund(order.paymentRef, order.totalCents);
	}

	const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
	await db.transaction(async (tx) => {
		for (const item of items) {
			if (!item.variantId) continue;
			await tx
				.update(productVariants)
				.set({ stock: sql`${productVariants.stock} + ${item.qty}` })
				.where(eq(productVariants.id, item.variantId));
		}
		await tx
			.update(orders)
			.set({ status: 'refunded', updatedAt: new Date() })
			.where(eq(orders.id, orderId));
	});

	return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Lectures                                                            */
/* ------------------------------------------------------------------ */

async function attachItems(orderRows: Order[]): Promise<OrderWithItems[]> {
	if (orderRows.length === 0) return [];
	const items = await getDb()
		.select()
		.from(orderItems)
		.where(
			inArray(
				orderItems.orderId,
				orderRows.map((o) => o.id)
			)
		);
	const byOrder = new Map<number, OrderItem[]>();
	for (const item of items) {
		const list = byOrder.get(item.orderId) ?? [];
		list.push(item);
		byOrder.set(item.orderId, list);
	}
	return orderRows.map((order) => ({ order, items: byOrder.get(order.id) ?? [] }));
}

export async function listOrders(status?: OrderStatus): Promise<OrderWithItems[]> {
	const query = getDb()
		.select()
		.from(orders)
		.where(status ? eq(orders.status, status) : undefined)
		.orderBy(desc(orders.createdAt))
		.limit(200);
	return attachItems(await query);
}

export async function getOrderById(id: number): Promise<OrderWithItems | null> {
	const rows = await getDb().select().from(orders).where(eq(orders.id, id)).limit(1);
	const withItems = await attachItems(rows);
	return withItems[0] ?? null;
}

export async function getOrderByToken(token: string): Promise<OrderWithItems | null> {
	const rows = await getDb().select().from(orders).where(eq(orders.publicToken, token)).limit(1);
	const withItems = await attachItems(rows);
	return withItems[0] ?? null;
}

export function parseOrderNumber(number: string): number | null {
	const match = /^EV-\d{4}-(\d+)$/.exec(number.trim());
	if (!match) return null;
	const id = Number(match[1]);
	return Number.isInteger(id) && id > 0 ? id : null;
}

/** Retrouve une commande depuis son numéro + email (sans compte client). */
export async function findOrderByNumberAndEmail(
	number: string,
	email: string
): Promise<OrderWithItems | null> {
	const id = parseOrderNumber(number);
	if (!id) return null;
	const withItems = await getOrderById(id);
	if (!withItems) return null;
	if (withItems.order.email !== email.trim().toLowerCase()) return null;
	return withItems;
}

/* ------------------------------------------------------------------ */
/* Tableau de bord                                                     */
/* ------------------------------------------------------------------ */

export async function dashboardStats(): Promise<{
	toShip: number;
	pendingPayment: number;
	unreadMessages: number;
}> {
	const db = getDb();
	const [toShip] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(orders)
		.where(eq(orders.status, 'paid'));
	const [pendingPayment] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(orders)
		.where(eq(orders.status, 'pending_payment'));
	const [unread] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(contactMessages)
		.where(eq(contactMessages.read, false));
	return {
		toShip: toShip?.count ?? 0,
		pendingPayment: pendingPayment?.count ?? 0,
		unreadMessages: unread?.count ?? 0
	};
}

export { orderNumber };
