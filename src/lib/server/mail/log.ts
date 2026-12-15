import type { MailMessage, MailProvider } from './provider';

/**
 * Fournisseur par défaut en développement : écrit les emails dans les logs
 * du serveur au lieu de les envoyer. Aucune configuration requise.
 */
export class LogMailProvider implements MailProvider {
	readonly id = 'log';

	async send(message: MailMessage): Promise<void> {
		console.info(
			`\n[mail:log] → ${message.to}${message.toName ? ` (${message.toName})` : ''}\n` +
				`  sujet : ${message.subject}\n` +
				`  ${message.text.split('\n').join('\n  ')}\n`
		);
	}
}
