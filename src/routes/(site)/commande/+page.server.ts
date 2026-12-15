import { fail, redirect, isRedirect } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { clearCart, readCart } from '$lib/server/cart-cookie';
import {
	cancelPendingOrder,
	createOrder,
	getShippingQuotes,
	resolveCart,
	setOrderPaymentRef
} from '$lib/server/orders';
import { getPaymentProvider } from '$lib/server/payments';
import { serverEnv } from '$lib/server/env';
import { orderNumber } from '$lib/domain/orders';

const checkoutSchema = z.object({
	email: z.string().trim().email('Adresse email invalide.'),
	customerName: z.string().trim().min(2, 'Indiquez votre nom complet.').max(120),
	line1: z.string().trim().min(5, 'Adresse trop courte.').max(160),
	line2: z.string().trim().max(160).optional().default(''),
	postalCode: z.string().trim().regex(/^\d{5}$/, 'Code postal à 5 chiffres.'),
	city: z.string().trim().min(2, 'Indiquez votre ville.').max(80),
	serviceId: z.string().min(1, 'Choisissez un mode de livraison.'),
	note: z.string().trim().max(600).optional().default('')
});

export const load: PageServerLoad = async ({ cookies }) => {
	const cart = readCart(cookies);
	const resolution = await resolveCart(cart);
	if (resolution.lines.length === 0) throw redirect(303, '/panier');

	const quotes = await getShippingQuotes(resolution.totalWeightG);
	return {
		lines: resolution.lines,
		issues: resolution.issues,
		subtotalCents: resolution.subtotalCents,
		totalWeightG: resolution.totalWeightG,
		quotes
	};
};

export const actions: Actions = {
	submit: async ({ request, cookies }) => {
		const form = await request.formData();
		const raw = Object.fromEntries(form);
		const parsed = checkoutSchema.safeParse(raw);

		if (!parsed.success) {
			return fail(400, {
				errors: parsed.error.issues.map((issue) => issue.message),
				values: raw as Record<string, string>
			});
		}

		const input = parsed.data;
		const cart = readCart(cookies);
		const provider = getPaymentProvider();

		const created = await createOrder({
			cart,
			email: input.email,
			customerName: input.customerName,
			address: {
				name: input.customerName,
				line1: input.line1,
				line2: input.line2 || undefined,
				postalCode: input.postalCode,
				city: input.city,
				country: 'France'
			},
			serviceId: input.serviceId,
			note: input.note,
			paymentProvider: provider.id
		});

		if (!created.ok) {
			return fail(400, { errors: created.errors, values: raw as Record<string, string> });
		}

		const { order, items } = created;
		const successUrl = `${serverEnv.appUrl}/commande/confirmation/${order.publicToken}?session_id={CHECKOUT_SESSION_ID}`;

		try {
			const payment = await provider.createPayment({
				order: {
					id: order.id,
					number: orderNumber(order),
					email: order.email,
					customerName: order.customerName,
					subtotalCents: order.subtotalCents,
					shippingCents: order.shippingCents,
					totalCents: order.totalCents,
					shippingLabel: order.serviceLabel
				},
				items: items.map((item) => ({
					title: item.productTitle,
					subtitle: item.variantLabel,
					unitPriceCents: item.unitPriceCents,
					qty: item.qty
				})),
				successUrl,
				cancelUrl: `${serverEnv.appUrl}/panier`,
				notificationUrl: `${serverEnv.appUrl}/api/webhooks/payments/${provider.id}`
			});

			await setOrderPaymentRef(order.id, payment.providerRef);
			clearCart(cookies);
			throw redirect(303, payment.redirectUrl);
		} catch (error) {
			if (isRedirect(error)) throw error;
			console.error('[checkout] initialisation du paiement impossible', error);
			await cancelPendingOrder(order.id);
			return fail(500, {
				errors: [
					'Le paiement n’a pas pu être initialisé. Votre panier est conservé, réessayez dans un instant.'
				],
				values: raw as Record<string, string>
			});
		}
	}
};
