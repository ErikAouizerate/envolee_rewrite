/**
 * Panier côté client : uniquement des identifiants de variantes et des quantités.
 * Les prix, poids et stocks ne sont JAMAIS lus depuis le panier : ils sont
 * toujours recalculés depuis la base au moment du checkout.
 */
export type CartLine = { variantId: number; qty: number };
export type Cart = CartLine[];

export const MAX_LINE_QTY = 20;

export function parseCart(raw: string | undefined | null): Cart {
	if (!raw) return [];
	try {
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		const lines: Cart = [];
		for (const item of parsed) {
			if (typeof item !== 'object' || item === null) continue;
			const variantId = Number((item as Record<string, unknown>).variantId);
			const qty = Number((item as Record<string, unknown>).qty);
			if (!Number.isInteger(variantId) || variantId <= 0) continue;
			if (!Number.isInteger(qty) || qty <= 0) continue;
			lines.push({ variantId, qty: Math.min(qty, MAX_LINE_QTY) });
		}
		return mergeLines(lines);
	} catch {
		return [];
	}
}

export function mergeLines(lines: Cart): Cart {
	const map = new Map<number, number>();
	for (const line of lines) {
		const total = (map.get(line.variantId) ?? 0) + line.qty;
		map.set(line.variantId, Math.min(total, MAX_LINE_QTY));
	}
	return [...map.entries()].map(([variantId, qty]) => ({ variantId, qty }));
}

export function serializeCart(cart: Cart): string {
	return JSON.stringify(cart.map(({ variantId, qty }) => ({ variantId, qty })));
}

export function addLine(cart: Cart, variantId: number, qty = 1): Cart {
	return mergeLines([...cart, { variantId, qty }]);
}

export function setLineQty(cart: Cart, variantId: number, qty: number): Cart {
	if (qty <= 0) return removeLine(cart, variantId);
	return mergeLines([
		...cart.filter((l) => l.variantId !== variantId),
		{ variantId, qty: Math.min(qty, MAX_LINE_QTY) }
	]);
}

export function removeLine(cart: Cart, variantId: number): Cart {
	return cart.filter((l) => l.variantId !== variantId);
}

export function totalQty(cart: Cart): number {
	return cart.reduce((sum, line) => sum + line.qty, 0);
}

/** Sous-total et poids d'un panier résolu avec les données de la base. */
export type ResolvedLine = {
	variantId: number;
	productId: number;
	productSlug: string;
	productTitle: string;
	variantLabel: string;
	unitPriceCents: number;
	weightG: number;
	qty: number;
	stock: number;
	active: boolean;
};

export function computeSubtotalCents(lines: ResolvedLine[]): number {
	return lines.reduce((sum, l) => sum + l.unitPriceCents * l.qty, 0);
}

export function computeTotalWeightG(lines: ResolvedLine[]): number {
	return lines.reduce((sum, l) => sum + l.weightG * l.qty, 0);
}
