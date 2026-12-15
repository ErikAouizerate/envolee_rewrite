import { serverEnv } from '$lib/server/env';
import { sendMail } from '$lib/server/mail';
import {
	contactNotificationShop,
	orderConfirmationCustomer,
	orderNotificationShop,
	orderShippedCustomer
} from '$lib/server/mail/templates';
import { getContent } from '$lib/server/content';
import { sitePage } from '$lib/content/pages/site';
import type { OrderWithItems } from '$lib/server/orders';

async function shopName(): Promise<string> {
	const site = await getContent(sitePage);
	return site.brandName || 'L’Envolée';
}

function shopUrl(): string {
	return serverEnv.appUrl;
}

/** Email client + notification apiculteur après paiement. */
export async function notifyOrderPaid(order: OrderWithItems): Promise<void> {
	const name = await shopName();
	const ctx = { ...order, shopName: name, shopUrl: shopUrl() };
	const customer = orderConfirmationCustomer(ctx);
	await sendMail({ to: order.order.email, toName: order.order.customerName, ...customer });
	const shop = orderNotificationShop(ctx);
	await sendMail({ to: serverEnv.shopEmail, ...shop });
}

export async function notifyOrderShipped(order: OrderWithItems): Promise<void> {
	const name = await shopName();
	const ctx = { ...order, shopName: name, shopUrl: shopUrl() };
	const customer = orderShippedCustomer(ctx);
	await sendMail({ to: order.order.email, toName: order.order.customerName, ...customer });
}

export async function notifyContactMessage(input: {
	name: string;
	email: string;
	message: string;
}): Promise<void> {
	const name = await shopName();
	const shop = contactNotificationShop({ ...input, shopName: name, shopUrl: shopUrl() });
	await sendMail({ to: serverEnv.shopEmail, replyTo: input.email, ...shop });
}
