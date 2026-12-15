/**
 * Abstraction email. Implémenter cette interface suffit pour brancher un
 * autre fournisseur (Brevo, Resend, Postmark…). Voir brevo.ts et log.ts.
 */
export type MailMessage = {
	to: string;
	toName?: string;
	subject: string;
	html: string;
	text: string;
	replyTo?: string;
};

export interface MailProvider {
	readonly id: string;
	send(message: MailMessage): Promise<void>;
}

export class MailConfigurationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'MailConfigurationError';
	}
}
