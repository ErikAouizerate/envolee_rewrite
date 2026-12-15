import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { deleteShippingService, listShippingServices, upsertShippingService } from '$lib/server/catalog';
import { listCarriers } from '$lib/server/shipping';
import { parseShippingServiceForm } from '$lib/server/admin-forms';
import { validateRateGrid } from '$lib/domain/shipping';

export const load: PageServerLoad = async () => {
	const services = await listShippingServices(true);
	return { services, carriers: listCarriers() };
};

export const actions: Actions = {
	save: async ({ request }) => {
		const parsed = parseShippingServiceForm(await request.formData());
		if (!parsed.ok) return fail(400, { errors: parsed.errors });

		const gridErrors = validateRateGrid(parsed.values.rates);
		if (gridErrors.length > 0) return fail(400, { errors: gridErrors });

		try {
			await upsertShippingService(parsed.values);
		} catch {
			return fail(400, { errors: ['Cet identifiant de service est déjà utilisé.'] });
		}
		return { saved: true };
	},

	delete: async ({ request }) => {
		const form = await request.formData();
		const id = Number(form.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Service introuvable.' });
		await deleteShippingService(id);
		return { deleted: true };
	}
};
