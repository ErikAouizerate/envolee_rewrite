import { describe, expect, it } from 'vitest';
import {
	canCancel,
	canMarkShipped,
	canRefund,
	orderNumber,
	ORDER_STATUS_LABELS
} from './orders';

describe('commandes', () => {
	it('génère un numéro chronologique lisible', () => {
		expect(orderNumber({ id: 42, createdAt: new Date('2025-06-01') })).toBe('EV-2025-00042');
		expect(orderNumber({ id: 7, createdAt: '2024-01-15T10:00:00Z' })).toBe('EV-2024-00007');
	});

	it('autorise les transitions cohérentes', () => {
		expect(canMarkShipped('paid')).toBe(true);
		expect(canMarkShipped('pending_payment')).toBe(false);
		expect(canMarkShipped('shipped')).toBe(false);

		expect(canCancel('pending_payment')).toBe(true);
		expect(canCancel('paid')).toBe(true);
		expect(canCancel('shipped')).toBe(false);

		expect(canRefund('paid')).toBe(true);
		expect(canRefund('shipped')).toBe(true);
		expect(canRefund('pending_payment')).toBe(false);
	});

	it('a un libellé pour chaque statut', () => {
		expect(Object.keys(ORDER_STATUS_LABELS)).toHaveLength(5);
	});
});
