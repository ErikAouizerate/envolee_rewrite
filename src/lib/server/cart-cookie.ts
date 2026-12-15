import type { Cookies } from '@sveltejs/kit';
import { parseCart, serializeCart, totalQty, type Cart } from '$lib/domain/cart';
import { serverEnv } from '$lib/server/env';

const COOKIE_NAME = 'envolee_cart';
const MAX_AGE = 60 * 60 * 24 * 30;

export function readCart(cookies: Cookies): Cart {
	return parseCart(cookies.get(COOKIE_NAME));
}

export function writeCart(cookies: Cookies, cart: Cart): void {
	cookies.set(COOKIE_NAME, serializeCart(cart), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: serverEnv.appUrl.startsWith('https'),
		maxAge: cart.length === 0 ? 0 : MAX_AGE
	});
}

export function cartCount(cart: Cart): number {
	return totalQty(cart);
}

export function clearCart(cookies: Cookies): void {
	cookies.delete(COOKIE_NAME, { path: '/' });
}
