import { formatPrice } from '$lib/domain/money';
import { orderNumber } from '$lib/domain/orders';
import type { Order, OrderItem } from '$lib/server/orders';

type OrderMailContext = {
	order: Order;
	items: OrderItem[];
	shopName: string;
	shopUrl: string;
};

function layout(title: string, bodyHtml: string, shopName: string, shopUrl: string): string {
	return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:#faf8f4;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2622;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #eee7db;border-radius:12px;padding:28px;">
<tr><td style="font-family:Georgia,serif;font-size:20px;color:#9a6b1f;padding-bottom:16px;">${escapeHtml(shopName)}</td></tr>
<tr><td>${bodyHtml}</td></tr>
<tr><td style="padding-top:24px;font-size:12px;color:#8a8177;">${escapeHtml(shopName)} — ${escapeHtml(shopUrl.replace(/^https?:\/\//, ''))}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function itemsTable(items: OrderItem[]): string {
	const rows = items
		.map(
			(item) => `<tr>
<td style="padding:6px 0;border-bottom:1px solid #f0ebe2;">${escapeHtml(item.productTitle)}<br><span style="color:#8a8177;font-size:13px;">${escapeHtml(item.variantLabel)} × ${item.qty}</span></td>
<td align="right" style="padding:6px 0;border-bottom:1px solid #f0ebe2;white-space:nowrap;">${formatPrice(item.unitPriceCents * item.qty)}</td>
</tr>`
		)
		.join('');
	return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:16px 0;">${rows}</table>`;
}

function addressLine(order: Order): string {
	const a = order.shippingAddress;
	return [a.name, a.line1, a.line2, `${a.postalCode} ${a.city}`, a.country]
		.filter((v): v is string => Boolean(v))
		.map(escapeHtml)
		.join('<br>');
}

function totalsTable(order: Order): string {
	const shipping = order.shippingCents === 0 ? 'Offerte' : formatPrice(order.shippingCents);
	return `<table role="presentation" width="100%" style="font-size:14px;">
<tr><td>Sous-total</td><td align="right">${formatPrice(order.subtotalCents)}</td></tr>
<tr><td>${escapeHtml(order.serviceLabel)}</td><td align="right">${shipping}</td></tr>
<tr><td style="padding-top:8px;font-weight:600;">Total</td><td align="right" style="padding-top:8px;font-weight:600;">${formatPrice(order.totalCents)}</td></tr>
</table>`;
}

export function orderConfirmationCustomer(ctx: OrderMailContext) {
	const number = orderNumber(ctx.order);
	const subject = `Votre commande ${number} est confirmée`;
	const html = layout(
		subject,
		`<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;">Merci pour votre commande&nbsp;!</h1>
<p>Bonjour ${escapeHtml(ctx.order.customerName)},</p>
<p>Nous avons bien reçu votre paiement. Votre commande <strong>${number}</strong> est en préparation.</p>
${itemsTable(ctx.items)}
${totalsTable(ctx.order)}
<p style="font-size:14px;color:#5b544c;"><strong>Livraison :</strong> ${escapeHtml(ctx.order.serviceLabel)}</p>
<p style="font-size:14px;color:#5b544c;">${addressLine(ctx.order)}</p>
<p style="font-size:13px;color:#8a8177;margin-top:20px;">Vous recevrez un nouvel email dès l’expédition de votre colis.</p>`,
		ctx.shopName,
		ctx.shopUrl
	);
	const text = [
		`Merci pour votre commande !`,
		``,
		`Commande ${number}`,
		...ctx.items.map(
			(i) => `- ${i.productTitle} ${i.variantLabel} ×${i.qty} : ${formatPrice(i.unitPriceCents * i.qty)}`
		),
		`Livraison (${ctx.order.serviceLabel}) : ${formatPrice(ctx.order.shippingCents)}`,
		`Total : ${formatPrice(ctx.order.totalCents)}`,
		``,
		`Livraison à : ${ctx.order.shippingAddress.name}, ${ctx.order.shippingAddress.line1}, ${ctx.order.shippingAddress.postalCode} ${ctx.order.shippingAddress.city}`
	].join('\n');
	return { subject, html, text };
}

export function orderNotificationShop(ctx: OrderMailContext) {
	const number = orderNumber(ctx.order);
	const subject = `Nouvelle commande ${number} — ${formatPrice(ctx.order.totalCents)}`;
	const html = layout(
		subject,
		`<h1 style="font-family:Georgia,serif;font-size:20px;margin:0 0 12px;">Nouvelle commande à expédier</h1>
<p style="font-size:14px;"><strong>${number}</strong> — ${escapeHtml(ctx.order.customerName)} (${escapeHtml(ctx.order.email)})</p>
${itemsTable(ctx.items)}
${totalsTable(ctx.order)}
<p style="font-size:14px;color:#5b544c;"><strong>Livraison :</strong> ${escapeHtml(ctx.order.serviceLabel)}</p>
<p style="font-size:14px;color:#5b544c;">${addressLine(ctx.order)}</p>
${ctx.order.customerNote ? `<p style="font-size:14px;background:#faf6ee;padding:10px;border-radius:8px;">Note client : ${escapeHtml(ctx.order.customerNote)}</p>` : ''}`,
		ctx.shopName,
		ctx.shopUrl
	);
	const text = [
		`Nouvelle commande ${number}`,
		`${ctx.order.customerName} <${ctx.order.email}>`,
		...ctx.items.map((i) => `- ${i.productTitle} ${i.variantLabel} ×${i.qty}`),
		`Total : ${formatPrice(ctx.order.totalCents)}`,
		`Livraison : ${ctx.order.serviceLabel}`,
		`${ctx.order.shippingAddress.name}, ${ctx.order.shippingAddress.line1}, ${ctx.order.shippingAddress.postalCode} ${ctx.order.shippingAddress.city}`
	].join('\n');
	return { subject, html, text };
}

export function orderShippedCustomer(ctx: OrderMailContext) {
	const number = orderNumber(ctx.order);
	const subject = `Votre commande ${number} a été expédiée`;
	const tracking = ctx.order.trackingNumber
		? `<p style="font-size:14px;">Numéro de suivi : <strong>${escapeHtml(ctx.order.trackingNumber)}</strong>${
				ctx.order.trackingUrl
					? ` — <a href="${escapeHtml(ctx.order.trackingUrl)}" style="color:#9a6b1f;">suivre mon colis</a>`
					: ''
			}</p>`
		: '';
	const html = layout(
		subject,
		`<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;">Votre commande est en route</h1>
<p>Bonjour ${escapeHtml(ctx.order.customerName)},</p>
<p>Votre commande <strong>${number}</strong> vient d’être expédiée.</p>
${tracking}
<p style="font-size:13px;color:#8a8177;margin-top:20px;">Merci de votre confiance et bonne dégustation&nbsp;!</p>`,
		ctx.shopName,
		ctx.shopUrl
	);
	const text = [
		`Votre commande ${number} a été expédiée.`,
		ctx.order.trackingNumber ? `Suivi : ${ctx.order.trackingNumber}` : '',
		ctx.order.trackingUrl ? ctx.order.trackingUrl : ''
	]
		.filter(Boolean)
		.join('\n');
	return { subject, html, text };
}

export function contactNotificationShop(input: {
	name: string;
	email: string;
	message: string;
	shopName: string;
	shopUrl: string;
}) {
	const subject = `Message de ${input.name}`;
	const html = layout(
		subject,
		`<h1 style="font-family:Georgia,serif;font-size:20px;margin:0 0 12px;">Nouveau message depuis le site</h1>
<p style="font-size:14px;"><strong>${escapeHtml(input.name)}</strong> — ${escapeHtml(input.email)}</p>
<p style="font-size:14px;white-space:pre-wrap;">${escapeHtml(input.message)}</p>`,
		input.shopName,
		input.shopUrl
	);
	const text = `${input.name} <${input.email}>\n\n${input.message}`;
	return { subject, html, text };
}
