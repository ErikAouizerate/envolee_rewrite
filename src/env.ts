import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Toutes les variables d'environnement du serveur, déclarées et typées ici.
 * SvelteKit génère les types de `$app/env/private` à partir de ce fichier.
 * Voir .env.example pour la documentation de chacune.
 */

const string = (fallback: string) => {
	return (value: string | undefined): string => value ?? fallback;
};

const optionalString = () => {
	return (value: string | undefined): string => value ?? '';
};

const boolean = (fallback: boolean) => {
	return (value: string | undefined): boolean => {
		if (value === undefined || value === '') return fallback;
		return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
	};
};

const integer = (fallback: number) => {
	return (value: string | undefined): number => {
		if (value === undefined || value === '') return fallback;
		const parsed = Number(value);
		if (!Number.isInteger(parsed)) throw new Error(`Nombre entier attendu, reçu « ${value} »`);
		return parsed;
	};
};

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Chaîne de connexion PostgreSQL.',
		schema: string('postgres://envolee:envolee@localhost:5432/envolee')
	},
	APP_URL: {
		description: 'URL publique du site (redirections, emails, URL canoniques, Open Graph et sitemap).',
		schema: string('http://localhost:5173')
	},
	MEDIA_DIR: {
		description: 'Dossier de stockage des images téléversées.',
		schema: string('./data/media')
	},
	MIGRATIONS_DIR: {
		description: 'Dossier des migrations SQL appliquées au démarrage.',
		schema: string('./drizzle')
	},
	RUN_MIGRATIONS: {
		description: 'Applique les migrations SQL au démarrage du serveur.',
		schema: boolean(true)
	},
	SESSION_SECRET: {
		description: 'Secret de session (non utilisé pour signer les cookies HttpOnly, gardé pour évolution).',
		schema: string('dev-secret-change-me')
	},
	ADMIN_EMAIL: {
		description: 'Email du premier compte administrateur (créé si la base est vide).',
		schema: optionalString()
	},
	ADMIN_PASSWORD: {
		description: 'Mot de passe du premier compte administrateur.',
		schema: optionalString()
	},
	LOW_STOCK_THRESHOLD: {
		description: 'Seuil d’alerte de stock bas dans l’administration.',
		schema: integer(5)
	},

	/* Paiement */
	PAYMENT_PROVIDER: {
		description: 'Prestataire de paiement actif : manual (développement) ou stripe.',
		schema: string('manual')
	},
	STRIPE_SECRET_KEY: { description: 'Clé secrète Stripe.', schema: optionalString() },
	STRIPE_WEBHOOK_SECRET: {
		description: 'Secret de signature des webhooks Stripe.',
		schema: optionalString()
	},

	/* Emails */
	MAIL_PROVIDER: {
		description: 'Fournisseur d’emails : log (développement) ou brevo.',
		schema: string('log')
	},
	MAIL_FROM_EMAIL: { description: 'Adresse expéditrice.', schema: string('noreply@envolee.local') },
	MAIL_FROM_NAME: { description: 'Nom expéditeur.', schema: string("L'Envolée") },
	BREVO_API_KEY: { description: 'Clé API Brevo.', schema: optionalString() },
	SHOP_EMAIL: {
		description: 'Adresse qui reçoit les notifications de commande et de contact.',
		schema: optionalString()
	}
});
