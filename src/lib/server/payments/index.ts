import { serverEnv } from '$lib/server/env';
import { ManualPaymentProvider } from './manual';
import { StripePaymentProvider } from './stripe';
import type { PaymentProvider } from './provider';

export type { PaymentProvider } from './provider';

const registry = new Map<string, PaymentProvider>([
	['manual', new ManualPaymentProvider()],
	['stripe', new StripePaymentProvider()]
]);

/** Prestataire actif, choisi par la variable d'environnement PAYMENT_PROVIDER. */
export function getPaymentProvider(): PaymentProvider {
	const id = serverEnv.paymentProvider;
	const provider = registry.get(id);
	if (!provider) {
		throw new Error(
			`PAYMENT_PROVIDER inconnu : « ${id} » (disponibles : ${[...registry.keys()].join(', ')})`
		);
	}
	return provider;
}

export function getPaymentProviderById(id: string): PaymentProvider | null {
	return registry.get(id) ?? null;
}

/** Enregistre un prestataire (utile pour les tests). */
export function registerPaymentProvider(provider: PaymentProvider): void {
	registry.set(provider.id, provider);
}
