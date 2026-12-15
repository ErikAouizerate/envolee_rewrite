import { relations } from 'drizzle-orm';
import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';

/* ------------------------------------------------------------------ */
/* Comptes administrateur                                              */
/* ------------------------------------------------------------------ */

export const users = pgTable(
	'users',
	{
		id: serial('id').primaryKey(),
		email: text('email').notNull(),
		passwordHash: text('password_hash').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('users_email_unique').on(t.email)]
);

export const sessions = pgTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: integer('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('sessions_user_idx').on(t.userId)]
);

/* ------------------------------------------------------------------ */
/* Médias                                                              */
/* ------------------------------------------------------------------ */

export const media = pgTable('media', {
	id: serial('id').primaryKey(),
	filename: text('filename').notNull(),
	mime: text('mime').notNull(),
	width: integer('width').notNull(),
	height: integer('height').notNull(),
	sizeBytes: integer('size_bytes').notNull(),
	alt: text('alt').notNull().default(''),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

export const products = pgTable(
	'products',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull(),
		title: text('title').notNull(),
		description: text('description').notNull().default(''),
		accent: text('accent'),
		imageId: integer('image_id').references(() => media.id, { onDelete: 'set null' }),
		active: boolean('active').notNull().default(true),
		position: integer('position').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('products_slug_unique').on(t.slug)]
);

export const productVariants = pgTable(
	'product_variants',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => products.id, { onDelete: 'cascade' }),
		label: text('label').notNull(),
		priceCents: integer('price_cents').notNull(),
		stock: integer('stock').notNull().default(0),
		weightG: integer('weight_g').notNull(),
		sku: text('sku'),
		position: integer('position').notNull().default(0),
		active: boolean('active').notNull().default(true)
	},
	(t) => [index('variants_product_idx').on(t.productId)]
);

/* ------------------------------------------------------------------ */
/* Commandes                                                           */
/* ------------------------------------------------------------------ */

export const orderStatusEnum = pgEnum('order_status', [
	'pending_payment',
	'paid',
	'shipped',
	'cancelled',
	'refunded'
]);

export type ShippingAddress = {
	name: string;
	line1: string;
	line2?: string;
	postalCode: string;
	city: string;
	country: string;
};

export const orders = pgTable(
	'orders',
	{
		id: serial('id').primaryKey(),
		publicToken: text('public_token').notNull(),
		status: orderStatusEnum('status').notNull().default('pending_payment'),
		email: text('email').notNull(),
		customerName: text('customer_name').notNull(),
		shippingAddress: jsonb('shipping_address').$type<ShippingAddress>().notNull(),
		carrierId: text('carrier_id').notNull(),
		serviceId: text('service_id').notNull(),
		serviceLabel: text('service_label').notNull(),
		shippingCents: integer('shipping_cents').notNull(),
		subtotalCents: integer('subtotal_cents').notNull(),
		totalCents: integer('total_cents').notNull(),
		paymentProvider: text('payment_provider').notNull(),
		paymentRef: text('payment_ref'),
		trackingNumber: text('tracking_number'),
		trackingUrl: text('tracking_url'),
		customerNote: text('customer_note'),
		internalNote: text('internal_note'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		paidAt: timestamp('paid_at', { withTimezone: true }),
		shippedAt: timestamp('shipped_at', { withTimezone: true }),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		uniqueIndex('orders_public_token_unique').on(t.publicToken),
		index('orders_status_idx').on(t.status),
		index('orders_email_idx').on(t.email)
	]
);

export const orderItems = pgTable(
	'order_items',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => orders.id, { onDelete: 'cascade' }),
		variantId: integer('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
		productTitle: text('product_title').notNull(),
		variantLabel: text('variant_label').notNull(),
		unitPriceCents: integer('unit_price_cents').notNull(),
		qty: integer('qty').notNull(),
		weightG: integer('weight_g').notNull()
	},
	(t) => [index('order_items_order_idx').on(t.orderId)]
);

/* ------------------------------------------------------------------ */
/* Livraison                                                           */
/* ------------------------------------------------------------------ */

export const shippingServices = pgTable(
	'shipping_services',
	{
		id: serial('id').primaryKey(),
		carrierId: text('carrier_id').notNull().default('manual'),
		serviceId: text('service_id').notNull(),
		label: text('label').notNull(),
		description: text('description').notNull().default(''),
		active: boolean('active').notNull().default(true),
		position: integer('position').notNull().default(0)
	},
	(t) => [uniqueIndex('shipping_services_service_unique').on(t.serviceId)]
);

export const shippingRates = pgTable(
	'shipping_rates',
	{
		id: serial('id').primaryKey(),
		servicePk: integer('service_pk')
			.notNull()
			.references(() => shippingServices.id, { onDelete: 'cascade' }),
		minWeightG: integer('min_weight_g').notNull().default(0),
		maxWeightG: integer('max_weight_g').notNull(),
		priceCents: integer('price_cents').notNull()
	},
	(t) => [index('shipping_rates_service_idx').on(t.servicePk)]
);

/* ------------------------------------------------------------------ */
/* Contenu éditable (voir $lib/domain/content.ts)                       */
/* ------------------------------------------------------------------ */

export const pages = pgTable('pages', {
	key: text('key').primaryKey(),
	content: jsonb('content').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
	updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' })
});

/* ------------------------------------------------------------------ */
/* Messages du formulaire de contact                                   */
/* ------------------------------------------------------------------ */

export const contactMessages = pgTable('contact_messages', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull(),
	message: text('message').notNull(),
	read: boolean('read').notNull().default(false),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

/* ------------------------------------------------------------------ */
/* Relations (pour les requêtes relationnelles)                        */
/* ------------------------------------------------------------------ */

export const productsRelations = relations(products, ({ many, one }) => ({
	variants: many(productVariants),
	image: one(media, { fields: [products.imageId], references: [media.id] })
}));

export const variantsRelations = relations(productVariants, ({ one }) => ({
	product: one(products, { fields: [productVariants.productId], references: [products.id] })
}));

export const ordersRelations = relations(orders, ({ many }) => ({
	items: many(orderItems)
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
	order: one(orders, { fields: [orderItems.orderId], references: [orders.id] })
}));

export const shippingServicesRelations = relations(shippingServices, ({ many }) => ({
	rates: many(shippingRates)
}));

export const shippingRatesRelations = relations(shippingRates, ({ one }) => ({
	service: one(shippingServices, {
		fields: [shippingRates.servicePk],
		references: [shippingServices.id]
	})
}));
