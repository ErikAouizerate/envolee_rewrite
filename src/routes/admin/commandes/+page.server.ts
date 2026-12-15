import type { PageServerLoad } from './$types';
import { listOrders } from '$lib/server/orders';
import { ORDER_STATUSES, type OrderStatus } from '$lib/domain/orders';

export const load: PageServerLoad = async ({ url }) => {
	const raw = url.searchParams.get('status');
	const status = raw && ORDER_STATUSES.includes(raw as OrderStatus) ? (raw as OrderStatus) : null;
	const orders = await listOrders(status ?? undefined);
	return { orders, status };
};
