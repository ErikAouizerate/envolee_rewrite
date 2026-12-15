import { dev } from '$app/env';
import {
	ADMIN_EMAIL,
	ADMIN_PASSWORD,
	APP_URL,
	BREVO_API_KEY,
	DATABASE_URL,
	LOW_STOCK_THRESHOLD,
	MAIL_FROM_EMAIL,
	MAIL_FROM_NAME,
	MAIL_PROVIDER,
	MEDIA_DIR,
	MIGRATIONS_DIR,
	PAYMENT_PROVIDER,
	RUN_MIGRATIONS,
	SESSION_SECRET,
	SHOP_EMAIL,
	STRIPE_SECRET_KEY,
	STRIPE_WEBHOOK_SECRET
} from '$app/env/private';

/**
 * Accès centralisé et typé à la configuration serveur.
 * Les variables sont déclarées dans src/env.ts.
 */
export const serverEnv = {
	databaseUrl: DATABASE_URL,
	isProduction: !dev,
	appUrl: APP_URL.replace(/\/$/, ''),
	mediaDir: MEDIA_DIR,
	migrationsDir: MIGRATIONS_DIR,
	runMigrations: RUN_MIGRATIONS,
	sessionSecret: SESSION_SECRET,
	adminEmail: ADMIN_EMAIL,
	adminPassword: ADMIN_PASSWORD,
	lowStockThreshold: LOW_STOCK_THRESHOLD,

	paymentProvider: PAYMENT_PROVIDER,
	stripeSecretKey: STRIPE_SECRET_KEY,
	stripeWebhookSecret: STRIPE_WEBHOOK_SECRET,

	mailProvider: MAIL_PROVIDER,
	mailFromEmail: MAIL_FROM_EMAIL,
	mailFromName: MAIL_FROM_NAME,
	brevoApiKey: BREVO_API_KEY,
	shopEmail: SHOP_EMAIL || ADMIN_EMAIL || 'contact@envolee.local'
};
