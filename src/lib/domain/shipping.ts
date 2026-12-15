/**
 * Domaine livraison — indépendant du transporteur.
 * Un « service » (Colissimo Domicile, Mondial Relay Point Relais, remise en main
 * propre…) porte une grille de tarifs par tranche de poids. Le transporteur
 * (colonne carrierId) n'est qu'une étiquette : le code qui génère le bordereau
 * est un adaptateur (voir $lib/server/shipping).
 */
export type ShippingRate = {
	minWeightG: number;
	maxWeightG: number;
	priceCents: number;
};

export type ShippingService = {
	id: number;
	carrierId: string;
	serviceId: string;
	label: string;
	description: string;
	active: boolean;
	position: number;
	rates: ShippingRate[];
};

export type ShippingQuote = {
	servicePk: number;
	carrierId: string;
	serviceId: string;
	label: string;
	description: string;
	priceCents: number;
};

/** Cherche la tranche correspondant au poids. `null` si hors grille. */
export function priceForWeight(rates: ShippingRate[], weightG: number): number | null {
	const sorted = [...rates].sort((a, b) => a.minWeightG - b.minWeightG);
	let price: number | null = null;
	for (const rate of sorted) {
		if (weightG > rate.maxWeightG) continue;
		if (weightG < rate.minWeightG) continue;
		price = rate.priceCents;
		break;
	}
	return price;
}

/** Devis pour tous les services actifs, triés par prix croissant. */
export function quoteAll(services: ShippingService[], weightG: number): ShippingQuote[] {
	const quotes: ShippingQuote[] = [];
	for (const service of services) {
		if (!service.active) continue;
		const priceCents = priceForWeight(service.rates, weightG);
		if (priceCents === null) continue;
		quotes.push({
			servicePk: service.id,
			carrierId: service.carrierId,
			serviceId: service.serviceId,
			label: service.label,
			description: service.description,
			priceCents
		});
	}
	return quotes.sort((a, b) => a.priceCents - b.priceCents);
}

export function findQuote(
	services: ShippingService[],
	weightG: number,
	serviceId: string
): ShippingQuote | null {
	return quoteAll(services, weightG).find((q) => q.serviceId === serviceId) ?? null;
}

/** Vérifie qu'une grille est cohérente (tranches contiguës, ordonnées). */
export function validateRateGrid(rates: ShippingRate[]): string[] {
	const errors: string[] = [];
	const sorted = [...rates].sort((a, b) => a.minWeightG - b.minWeightG);
	if (sorted.length === 0) errors.push('Aucune tranche de poids.');
	sorted.forEach((rate, i) => {
		if (rate.maxWeightG <= rate.minWeightG) {
			errors.push(`Tranche ${i + 1} : le poids maximum doit être supérieur au minimum.`);
		}
		if (rate.priceCents < 0) errors.push(`Tranche ${i + 1} : prix négatif.`);
		if (i > 0 && rate.minWeightG > sorted[i - 1].maxWeightG + 1) {
			errors.push(`Tranche ${i + 1} : laisse un trou de poids entre deux tranches.`);
		}
	});
	return errors;
}
