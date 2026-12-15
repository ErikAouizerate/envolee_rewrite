import Stripe from 'stripe';
import { serverEnv } from '$lib/server/env';
import {
	PaymentConfigurationError,
	type PaymentInitInput,
	type PaymentInitResult,
	type PaymentProvider,
	type PaymentWebhookEvent
} from './provider';

/**
 * Adaptateur Stripe — utilise Stripe Checkout hébergé : aucune donnée de carte
 * ne transite par le site, la 3DS/SCA et les moyens de paiement sont gérés
 * par Stripe. Pour un autre prestataire, dupliquer ce fichier et l'enregistrer
 * dans $lib/server/payments/index.ts.
 */
export class StripePaymentProvider implements PaymentProvider {
	readonly id = 'stripe';
	private client: Stripe | null = null;

	private get stripe(): Stripe {
		if (!this.client) {
			const key = serverEnv.stripeSecretKey;
			if (!key) throw new PaymentConfigurationError('STRIPE_SECRET_KEY manquant');
			this.client = new Stripe(key);
		}
		return this.client;
	}

	async createPayment(input: PaymentInitInput): Promise<PaymentInitResult> {
		const { order, items } = input;

		const session = await this.stripe.checkout.sessions.create({
			mode: 'payment',
			customer_email: order.email,
			client_reference_id: String(order.id),
			metadata: { orderId: String(order.id), orderNumber: order.number },
			line_items: [
				...items.map((item) => ({
					quantity: item.qty,
					price_data: {
						currency: 'eur',
						unit_amount: item.unitPriceCents,
						product_data: {
							name: item.title,
							...(item.subtitle ? { description: item.subtitle } : {})
						}
					}
				})),
				{
					quantity: 1,
					price_data: {
						currency: 'eur',
						unit_amount: order.shippingCents,
						product_data: { name: `Livraison — ${order.shippingLabel}` }
					}
				}
			],
			success_url: input.successUrl,
			cancel_url: input.cancelUrl
		});

		if (!session.url) throw new Error('Stripe n’a pas retourné d’URL de paiement');
		return { provider: this.id, redirectUrl: session.url, providerRef: session.id };
	}

	async verifyWebhook(request: Request): Promise<PaymentWebhookEvent> {
		const secret = serverEnv.stripeWebhookSecret;
		if (!secret) throw new PaymentConfigurationError('STRIPE_WEBHOOK_SECRET manquant');

		const signature = request.headers.get('stripe-signature');
		if (!signature) return { type: 'ignored' };

		const payload = await request.text();
		let event: Stripe.Event;
		try {
			event = this.stripe.webhooks.constructEvent(payload, signature, secret);
		} catch {
			return { type: 'ignored' };
		}

		if (event.type === 'checkout.session.completed') {
			const session = event.data.object as Stripe.Checkout.Session;
			const orderId = Number(session.metadata?.orderId ?? session.client_reference_id ?? 0);
			return {
				type: 'paid',
				providerRef: session.id,
				orderId: Number.isInteger(orderId) && orderId > 0 ? orderId : null,
				amountCents: session.amount_total ?? null
			};
		}

		if (event.type === 'checkout.session.expired') {
			const session = event.data.object as Stripe.Checkout.Session;
			const orderId = Number(session.metadata?.orderId ?? 0);
			return {
				type: 'failed',
				providerRef: session.id,
				orderId: Number.isInteger(orderId) && orderId > 0 ? orderId : null
			};
		}

		return { type: 'ignored' };
	}

	async refund(providerRef: string, amountCents: number): Promise<void> {
		const session = await this.stripe.checkout.sessions.retrieve(providerRef);
		const paymentIntent = session.payment_intent;
		if (typeof paymentIntent !== 'string') {
			throw new Error('Aucun paiement à rembourser pour cette commande');
		}
		await this.stripe.refunds.create({ payment_intent: paymentIntent, amount: amountCents });
	}
}
