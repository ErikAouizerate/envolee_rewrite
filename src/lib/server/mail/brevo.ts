import { serverEnv } from '$lib/server/env';
import { MailConfigurationError, type MailMessage, type MailProvider } from './provider';

/**
 * Adaptateur Brevo (transactionnel, hébergé en France, offre gratuite 300
 * mails/jour). Clé API : BREVO_API_KEY. L'expéditeur doit être un domaine
 * validé dans Brevo (SPF/DKIM).
 */
export class BrevoMailProvider implements MailProvider {
	readonly id = 'brevo';

	async send(message: MailMessage): Promise<void> {
		const apiKey = serverEnv.brevoApiKey;
		if (!apiKey) throw new MailConfigurationError('BREVO_API_KEY manquant');

		const response = await fetch('https://api.brevo.com/v3/smtp/email', {
			method: 'POST',
			headers: {
				'api-key': apiKey,
				'content-type': 'application/json',
				accept: 'application/json'
			},
			body: JSON.stringify({
				sender: { name: serverEnv.mailFromName, email: serverEnv.mailFromEmail },
				to: [{ email: message.to, ...(message.toName ? { name: message.toName } : {}) }],
				subject: message.subject,
				htmlContent: message.html,
				textContent: message.text,
				...(message.replyTo ? { replyTo: { email: message.replyTo } } : {})
			})
		});

		if (!response.ok) {
			const body = await response.text().catch(() => '');
			throw new Error(`Brevo a refusé l’envoi (${response.status}) : ${body.slice(0, 300)}`);
		}
	}
}
