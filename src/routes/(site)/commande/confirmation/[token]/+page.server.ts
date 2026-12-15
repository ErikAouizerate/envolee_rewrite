import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getOrderByToken, orderNumber } from '$lib/server/orders';

export const load: PageServerLoad = async ({ params }) => {
	const order = await getOrderByToken(params.token);
	if (!order) throw error(404, 'Commande introuvable.');
	return { order, number: orderNumber(order.order) };
};
