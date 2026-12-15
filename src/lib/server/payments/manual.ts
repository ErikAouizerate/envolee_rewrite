import type {
	PaymentInitInput,
	PaymentInitResult,
	PaymentProvider,
	PaymentWebhookEvent
} from './provider';

/**
 * Prestataire de développement : redirige vers une page de paiement simulée
 * du site. Permet de tester tout le tunnel (commande, emails, stock, admin)
 * sans aucune clé. Ne jamais l'utiliser en production tel quel.
 */
export class ManualPaymentProvider implements PaymentProvider {
	readonly id = 'manual';

	async createPayment(input: PaymentInitInput): Promise<PaymentInitResult> {
		const url = new URL(input.successUrl);
		const segments = url.pathname.split('/');
		const token = segments[segments.indexOf('confirmation') + 1] ?? '';
		const providerRef = `manual_${input.order.number}`;
		return {
			provider: this.id,
			redirectUrl: `/commande/simuler/${token}?ref=${encodeURIComponent(providerRef)}`,
			providerRef
		};
	}

	async verifyWebhook(): Promise<PaymentWebhookEvent> {
		return { type: 'ignored' };
	}

	async refund(): Promise<void> {
		/* Rien à rembourser côté prestataire en mode simulé. */
	}
}
