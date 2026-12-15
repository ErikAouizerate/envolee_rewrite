import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getPaymentProviderById } from '$lib/server/payments';
import { getOrderById, markOrderPaid } from '$lib/server/orders';
import { notifyOrderPaid } from '$lib/server/notify';

/**
 * Webhook de paiement : /api/webhooks/payments/[provider]
 * Chaque prestataire (Stripe, Mollie…) vérifie sa signature dans verifyWebhook().
 * Le traitement est idempotent : rejouer le webhook ne double pas la commande.
 */
export const POST: RequestHandler = async ({ params, request }) => {
	const provider = getPaymentProviderById(params.provider);
	if (!provider) return json({ error: 'Prestataire inconnu' }, { status: 404 });

	let event;
	try {
		event = await provider.verifyWebhook(request);
	} catch (error) {
		console.error('[webhook] vérification impossible', error);
		return json({ error: 'Signature invalide' }, { status: 400 });
	}

	if (event.type === 'ignored') return json({ received: true });

	if (event.orderId === null) return json({ received: true });

	if (event.type === 'failed') {
		return json({ received: true });
	}

	const result = await markOrderPaid(event.orderId, event.providerRef, event.amountCents);
	if (!result) return json({ received: true });

	if (!result.alreadyPaid) {
		const fresh = await getOrderById(event.orderId);
		if (fresh) await notifyOrderPaid(fresh);
		if (result.insufficient.length > 0) {
			console.warn('[webhook] stock insuffisant pour la commande', event.orderId, result.insufficient);
		}
	}

	return json({ received: true });
};
