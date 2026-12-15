import { describe, expect, it } from 'vitest';
import { formatPrice, formatWeight, parsePriceToCents, priceToInput } from './money';

describe('money', () => {
	it('formate les centimes en euros français', () => {
		expect(formatPrice(750).replace(/\u202f|\u00a0/g, ' ')).toBe('7,50 €');
		expect(formatPrice(0)).toContain('0,00');
	});

	it('convertit une saisie en centimes', () => {
		expect(parsePriceToCents('7.50')).toBe(750);
		expect(parsePriceToCents('7,5')).toBe(750);
		expect(parsePriceToCents('12')).toBe(1200);
		expect(parsePriceToCents('abc')).toBeNull();
		expect(parsePriceToCents('-3')).toBeNull();
		expect(parsePriceToCents('7.555')).toBeNull();
	});

	it('prépare une valeur pour un champ de formulaire', () => {
		expect(priceToInput(1950)).toBe('19.50');
	});

	it('formate les poids', () => {
		expect(formatWeight(400)).toBe('400 g');
		expect(formatWeight(1400)).toBe('1,4 kg');
		expect(formatWeight(2000)).toBe('2 kg');
	});
});
