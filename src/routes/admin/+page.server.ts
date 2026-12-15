import type { Actions, PageServerLoad } from './$types';
import { dashboardStats, listOrders } from '$lib/server/orders';
import { adjustStock, listLowStock } from '$lib/server/catalog';

export const load: PageServerLoad = async () => {
	const [stats, toShip, lowStock] = await Promise.all([
		dashboardStats(),
		listOrders('paid'),
		listLowStock()
	]);

	return {
		stats,
		toShip: toShip.slice(0, 5),
		lowStock
	};
};

export const actions: Actions = {
	adjustStock: async ({ request }) => {
		const form = await request.formData();
		const variantId = Number(form.get('variantId'));
		const delta = Number(form.get('delta'));
		if (!Number.isInteger(variantId) || !Number.isInteger(delta)) return { ok: false };
		await adjustStock(variantId, delta);
		return { ok: true };
	}
};
