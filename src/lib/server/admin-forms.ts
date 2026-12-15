import type { ProductInput, VariantInput } from '$lib/server/catalog';
import { parsePriceToCents } from '$lib/domain/money';

export type ProductFormResult =
	| { ok: true; product: ProductInput; variants: VariantInput[] }
	| { ok: false; errors: string[] };

/** Lit le formulaire d'édition d'un produit (champs et variantes indexés). */
export function parseProductForm(form: FormData): ProductFormResult {
	const errors: string[] = [];

	const product: ProductInput = {
		slug: String(form.get('slug') ?? '').trim(),
		title: String(form.get('title') ?? '').trim(),
		description: String(form.get('description') ?? '').trim(),
		accent: String(form.get('accent') ?? '').trim() || null,
		imageId: form.get('imageId') ? Number(form.get('imageId')) : null,
		active: form.get('active') === 'on',
		position: Number(form.get('position') ?? 0) || 0
	};

	const count = Number(form.get('variantCount') ?? 0);
	const variants: VariantInput[] = [];

	for (let i = 0; i < count; i++) {
		const label = String(form.get(`variants.${i}.label`) ?? '').trim();
		const priceRaw = String(form.get(`variants.${i}.price`) ?? '').trim();
		const stockRaw = String(form.get(`variants.${i}.stock`) ?? '').trim();
		const weightRaw = String(form.get(`variants.${i}.weight`) ?? '').trim();
		const sku = String(form.get(`variants.${i}.sku`) ?? '').trim();
		const idRaw = String(form.get(`variants.${i}.id`) ?? '').trim();

		// Une ligne entièrement vide est ignorée (ligne ajoutée puis abandonnée)
		if (!label && !priceRaw && !stockRaw && !weightRaw) continue;

		const priceCents = parsePriceToCents(priceRaw);
		if (priceCents === null) {
			errors.push(`Variante ${i + 1} : prix invalide (ex. 7.50).`);
			continue;
		}
		const weightG = Number(weightRaw);
		if (!Number.isInteger(weightG) || weightG <= 0) {
			errors.push(`Variante ${i + 1} : poids en grammes invalide.`);
			continue;
		}
		const stock = Number(stockRaw);
		if (!Number.isInteger(stock) || stock < 0) {
			errors.push(`Variante ${i + 1} : stock invalide.`);
			continue;
		}

		variants.push({
			id: idRaw ? Number(idRaw) : undefined,
			label,
			priceCents,
			stock,
			weightG,
			sku: sku || null,
			position: i,
			active: form.get(`variants.${i}.active`) === 'on'
		});
	}

	if (!product.title) errors.push('Le nom du produit est obligatoire.');
	if (!product.slug) errors.push('Le lien (slug) est obligatoire.');
	if (variants.length === 0) errors.push('Ajoutez au moins un pot (libellé, prix, poids, stock).');

	if (errors.length > 0) return { ok: false, errors };
	return { ok: true, product, variants };
}

export type ShippingServiceFormResult = {
	ok: boolean;
	errors: string[];
	values: {
		id?: number;
		carrierId: string;
		serviceId: string;
		label: string;
		description: string;
		active: boolean;
		position: number;
		rates: Array<{ minWeightG: number; maxWeightG: number; priceCents: number }>;
	};
};

export function parseShippingServiceForm(form: FormData): ShippingServiceFormResult {
	const errors: string[] = [];
	const idRaw = String(form.get('id') ?? '').trim();
	const rateCount = Number(form.get('rateCount') ?? 0);
	const rates: Array<{ minWeightG: number; maxWeightG: number; priceCents: number }> = [];

	for (let i = 0; i < rateCount; i++) {
		const min = Number(form.get(`rates.${i}.min`) ?? 0);
		const max = Number(form.get(`rates.${i}.max`) ?? 0);
		const price = parsePriceToCents(String(form.get(`rates.${i}.price`) ?? ''));
		if (!Number.isInteger(min) || min < 0) {
			errors.push(`Tranche ${i + 1} : poids minimum invalide.`);
			continue;
		}
		if (!Number.isInteger(max) || max <= min) {
			errors.push(`Tranche ${i + 1} : poids maximum invalide.`);
			continue;
		}
		if (price === null) {
			errors.push(`Tranche ${i + 1} : prix invalide (ex. 5.90).`);
			continue;
		}
		rates.push({ minWeightG: min, maxWeightG: max, priceCents: price });
	}

	const values = {
		id: idRaw ? Number(idRaw) : undefined,
		carrierId: String(form.get('carrierId') ?? 'manual').trim() || 'manual',
		serviceId: String(form.get('serviceId') ?? '').trim(),
		label: String(form.get('label') ?? '').trim(),
		description: String(form.get('description') ?? '').trim(),
		active: form.get('active') === 'on',
		position: Number(form.get('position') ?? 0) || 0,
		rates
	};

	if (!values.label) errors.push('Le nom du service est obligatoire.');
	if (!values.serviceId) errors.push('L’identifiant du service est obligatoire.');
	if (rates.length === 0) errors.push('Ajoutez au moins une tranche de poids.');

	return { ok: errors.length === 0, errors, values };
}
