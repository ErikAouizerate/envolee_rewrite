import { describe, expect, it } from 'vitest';
import {
	MAX_LINE_QTY,
	addLine,
	computeSubtotalCents,
	computeTotalWeightG,
	mergeLines,
	parseCart,
	removeLine,
	serializeCart,
	setLineQty,
	totalQty,
	type ResolvedLine
} from './cart';

describe('panier', () => {
	it('parse un panier valide et ignore les entrées corrompues', () => {
		expect(parseCart('[{"variantId":1,"qty":2}]')).toEqual([{ variantId: 1, qty: 2 }]);
		expect(parseCart('n’importe quoi')).toEqual([]);
		expect(parseCart(undefined)).toEqual([]);
		expect(parseCart('[{"variantId":"x","qty":1},{"variantId":2,"qty":-1},{"variantId":3,"qty":0}]')).toEqual([]);
		expect(parseCart('[{"variantId":1,"qty":999}]')).toEqual([{ variantId: 1, qty: MAX_LINE_QTY }]);
	});

	it('fusionne les lignes et plafonne la quantité', () => {
		const cart = mergeLines([
			{ variantId: 1, qty: 2 },
			{ variantId: 1, qty: 3 },
			{ variantId: 2, qty: 1 }
		]);
		expect(cart).toEqual([
			{ variantId: 1, qty: 5 },
			{ variantId: 2, qty: 1 }
		]);
		expect(addLine(cart, 1, 30).find((l) => l.variantId === 1)?.qty).toBe(MAX_LINE_QTY);
	});

	it('met à jour, retire et compte les lignes', () => {
		let cart = addLine([], 1, 1);
		cart = addLine(cart, 2, 2);
		expect(totalQty(cart)).toBe(3);
		expect(setLineQty(cart, 1, 4)).toEqual([
			{ variantId: 2, qty: 2 },
			{ variantId: 1, qty: 4 }
		]);
		expect(setLineQty(cart, 1, 0)).toEqual([{ variantId: 2, qty: 2 }]);
		expect(removeLine(cart, 2)).toEqual([{ variantId: 1, qty: 1 }]);
	});

	it('sérialise sans les prix (jamais stockés côté client)', () => {
		const cart = [{ variantId: 1, qty: 2 }];
		const raw = serializeCart(cart);
		expect(raw).toBe('[{"variantId":1,"qty":2}]');
		expect(parseCart(raw)).toEqual(cart);
	});

	it('calcule sous-total et poids depuis les lignes résolues', () => {
		const lines: ResolvedLine[] = [
			{
				variantId: 1,
				productId: 1,
				productSlug: 'miel',
				productTitle: 'Miel',
				variantLabel: '250 g',
				unitPriceCents: 750,
				weightG: 400,
				qty: 2,
				stock: 10,
				active: true
			},
			{
				variantId: 2,
				productId: 1,
				productSlug: 'miel',
				productTitle: 'Miel',
				variantLabel: '500 g',
				unitPriceCents: 1350,
				weightG: 750,
				qty: 1,
				stock: 10,
				active: true
			}
		];
		expect(computeSubtotalCents(lines)).toBe(2850);
		expect(computeTotalWeightG(lines)).toBe(1550);
	});
});
