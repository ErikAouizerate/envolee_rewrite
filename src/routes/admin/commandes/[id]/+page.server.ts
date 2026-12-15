import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	cancelPendingOrder,
	getOrderById,
	markOrderShipped,
	orderNumber,
	refundOrder
} from '$lib/server/orders';
import { notifyOrderShipped } from '$lib/server/notify';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) throw error(404, 'Commande introuvable.');
	const entry = await getOrderById(id);
	if (!entry) throw error(404, 'Commande introuvable.');
	return { entry, number: orderNumber(entry.order) };
};

export const actions: Actions = {
	ship: async ({ params, request }) => {
		const id = Number(params.id);
		const form = await request.formData();
		const trackingNumber = String(form.get('trackingNumber') ?? '').trim();
		const trackingUrl = String(form.get('trackingUrl') ?? '').trim();

		const result = await markOrderShipped(id, trackingNumber || null, trackingUrl || null);
		if (!result.ok) return fail(400, { error: 'Cette commande n’est plus en attente d’expédition.' });

		const fresh = await getOrderById(id);
		if (fresh) await notifyOrderShipped(fresh);
		return { shipped: true };
	},

	cancel: async ({ params }) => {
		const id = Number(params.id);
		const result = await cancelPendingOrder(id);
		if (!result.ok) return fail(400, { error: 'Seule une commande en attente de paiement peut être annulée.' });
		return { cancelled: true };
	},

	refund: async ({ params }) => {
		const id = Number(params.id);
		try {
			const result = await refundOrder(id);
			if (!result.ok) return fail(400, { error: result.errors.join(' ') });
			return { refunded: true };
		} catch (cause) {
			console.error('[admin] remboursement impossible', cause);
			return fail(500, { error: 'Le remboursement a échoué. Vérifiez le prestataire de paiement.' });
		}
	}
};
