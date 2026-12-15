/**
 * Abstraction de paiement. Implémenter cette interface suffit pour brancher
 * un autre prestataire (Mollie, Payplug…) : voir stripe.ts et manual.ts.
 */
export type PaymentItem = {
	title: string;
	subtitle?: string;
	unitPriceCents: number;
	qty: number;
};

export type PaymentInitInput = {
	order: {
		id: number;
		number: string;
		email: string;
		customerName: string;
		subtotalCents: number;
		shippingCents: number;
		totalCents: number;
		shippingLabel: string;
	};
	items: PaymentItem[];
	successUrl: string;
	cancelUrl: string;
	notificationUrl: string;
};

export type PaymentInitResult = {
	provider: string;
	/** URL vers laquelle rediriger le client (paiement hébergé). */
	redirectUrl: string;
	/** Référence côté prestataire (session / payment intent). */
	providerRef: string;
};

export type PaymentWebhookEvent =
	| { type: 'paid'; providerRef: string; orderId: number | null; amountCents: number | null }
	| { type: 'failed'; providerRef: string; orderId: number | null }
	| { type: 'ignored' };

export interface PaymentProvider {
	readonly id: string;
	createPayment(input: PaymentInitInput): Promise<PaymentInitResult>;
	verifyWebhook(request: Request): Promise<PaymentWebhookEvent>;
	refund(providerRef: string, amountCents: number): Promise<void>;
}

export class PaymentConfigurationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'PaymentConfigurationError';
	}
}
