import { serverEnv } from '$lib/server/env';
import { BrevoMailProvider } from './brevo';
import { LogMailProvider } from './log';
import { MailConfigurationError, type MailMessage, type MailProvider } from './provider';

export type { MailMessage, MailProvider } from './provider';

const registry = new Map<string, MailProvider>([
	['log', new LogMailProvider()],
	['brevo', new BrevoMailProvider()]
]);

export function getMailProvider(): MailProvider {
	const id = serverEnv.mailProvider;
	const provider = registry.get(id);
	if (!provider) {
		throw new MailConfigurationError(
			`MAIL_PROVIDER inconnu : « ${id} » (disponibles : ${[...registry.keys()].join(', ')})`
		);
	}
	return provider;
}

export function registerMailProvider(provider: MailProvider): void {
	registry.set(provider.id, provider);
}

/**
 * Envoi « best effort » : un email qui échoue ne doit jamais faire échouer
 * une commande ni un paiement. Les erreurs sont journalisées.
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
	try {
		await getMailProvider().send(message);
		return true;
	} catch (error) {
		console.error('[mail] échec d’envoi', error);
		return false;
	}
}
