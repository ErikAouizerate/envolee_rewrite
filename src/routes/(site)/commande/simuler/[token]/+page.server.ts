import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	cancelPendingOrder,
	getOrderById,
	getOrderByToken,
	markOrderPaid,
	orderNumber
} from '$lib/server/orders';
import { notifyOrderPaid } from '$lib/server/notify';

export const load: PageServerLoad = async ({ params }) => {
	const order = await getOrderByToken(params.token);
	if (!order) throw error(404, 'Commande introuvable.');
	if (order.order.status !== 'pending_payment') {
		throw redirect(303, `/commande/confirmation/${params.token}`);
	}
	return { order, number: orderNumber(order.order) };
};

export const actions: Actions = {
	pay: async ({ params }) => {
		const order = await getOrderByToken(params.token);
		if (!order) throw error(404, 'Commande introuvable.');

		const result = await markOrderPaid(
			order.order.id,
			order.order.paymentRef ?? `manual_${order.order.id}`,
			order.order.totalCents
		);
		if (!result) throw error(404, 'Commande introuvable.');

		const fresh = await getOrderById(order.order.id);
		if (fresh) await notifyOrderPaid(fresh);

		throw redirect(303, `/commande/confirmation/${params.token}`);
	},

	cancel: async ({ params }) => {
		const order = await getOrderByToken(params.token);
		if (order) await cancelPendingOrder(order.order.id);
		throw redirect(303, '/miels');
	}
};
