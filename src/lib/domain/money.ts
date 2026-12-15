const eur = new Intl.NumberFormat('fr-FR', {
	style: 'currency',
	currency: 'EUR'
});

/** 1250 → « 12,50 € » */
export function formatPrice(cents: number): string {
	return eur.format(cents / 100);
}

/** « 12,50 » ou « 12.50 » → 1250 (centimes). Retourne null si invalide. */
export function parsePriceToCents(input: string): number | null {
	const normalized = input.replace(',', '.').trim();
	if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
	return Math.round(Number(normalized) * 100);
}

/** 1250 → « 12.50 » (valeur d'input HTML) */
export function priceToInput(cents: number): string {
	return (cents / 100).toFixed(2);
}

export function formatWeight(grams: number): string {
	if (grams >= 1000) {
		return `${String(grams / 1000).replace('.', ',')} kg`;
	}
	return `${grams} g`;
}
