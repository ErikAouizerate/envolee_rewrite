export type OrderStatus = 'pending_payment' | 'paid' | 'shipped' | 'cancelled' | 'refunded';

export const ORDER_STATUSES: OrderStatus[] = [
	'pending_payment',
	'paid',
	'shipped',
	'cancelled',
	'refunded'
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
	pending_payment: 'En attente de paiement',
	paid: 'Payée — à expédier',
	shipped: 'Expédiée',
	cancelled: 'Annulée',
	refunded: 'Remboursée'
};

/** Classes Tailwind associées au badge de statut. */
export const ORDER_STATUS_TONES: Record<OrderStatus, string> = {
	pending_payment: 'bg-amber-100 text-amber-800',
	paid: 'bg-emerald-100 text-emerald-800',
	shipped: 'bg-sky-100 text-sky-800',
	cancelled: 'bg-stone-200 text-stone-600',
	refunded: 'bg-rose-100 text-rose-800'
};

export function canMarkShipped(status: OrderStatus): boolean {
	return status === 'paid';
}

export function canCancel(status: OrderStatus): boolean {
	return status === 'pending_payment' || status === 'paid';
}

export function canRefund(status: OrderStatus): boolean {
	return status === 'paid' || status === 'shipped';
}

/** Numéro de commande lisible, chronologique : EV-2025-00042 */
export function orderNumber(order: { id: number; createdAt: Date | string }): string {
	const year = new Date(order.createdAt).getFullYear();
	return `EV-${year}-${String(order.id).padStart(5, '0')}`;
}
