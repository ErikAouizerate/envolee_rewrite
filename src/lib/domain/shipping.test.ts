import { describe, expect, it } from 'vitest';
import {
	findQuote,
	priceForWeight,
	quoteAll,
	validateRateGrid,
	type ShippingService
} from './shipping';

const services: ShippingService[] = [
	{
		id: 1,
		carrierId: 'manual',
		serviceId: 'colissimo-home',
		label: 'Colissimo à domicile',
		description: '',
		active: true,
		position: 0,
		rates: [
			{ minWeightG: 0, maxWeightG: 500, priceCents: 590 },
			{ minWeightG: 501, maxWeightG: 1000, priceCents: 790 },
			{ minWeightG: 1001, maxWeightG: 2000, priceCents: 990 }
		]
	},
	{
		id: 2,
		carrierId: 'manual',
		serviceId: 'relay',
		label: 'Point relais',
		description: '',
		active: true,
		position: 1,
		rates: [{ minWeightG: 0, maxWeightG: 3000, priceCents: 450 }]
	},
	{
		id: 3,
		carrierId: 'manual',
		serviceId: 'inactive',
		label: 'Masqué',
		description: '',
		active: false,
		position: 2,
		rates: [{ minWeightG: 0, maxWeightG: 3000, priceCents: 1 }]
	}
];

describe('livraison', () => {
	it('trouve la tranche correspondant au poids', () => {
		expect(priceForWeight(services[0].rates, 400)).toBe(590);
		expect(priceForWeight(services[0].rates, 500)).toBe(590);
		expect(priceForWeight(services[0].rates, 501)).toBe(790);
		expect(priceForWeight(services[0].rates, 2000)).toBe(990);
		expect(priceForWeight(services[0].rates, 2001)).toBeNull();
	});

	it('ne propose pas les services inactifs et trie par prix', () => {
		const quotes = quoteAll(services, 400);
		expect(quotes.map((q) => q.serviceId)).toEqual(['relay', 'colissimo-home']);
		expect(quotes[0].priceCents).toBe(450);
	});

	it('ignore un service sans tranche correspondante', () => {
		const quotes = quoteAll(services, 5000);
		expect(quotes).toEqual([]);
	});

	it('retrouve un devis par identifiant de service', () => {
		expect(findQuote(services, 900, 'colissimo-home')?.priceCents).toBe(790);
		expect(findQuote(services, 900, 'inconnu')).toBeNull();
	});

	it('valide une grille de tarifs', () => {
		expect(validateRateGrid(services[0].rates)).toEqual([]);
		expect(validateRateGrid([])).toHaveLength(1);
		expect(
			validateRateGrid([
				{ minWeightG: 0, maxWeightG: 500, priceCents: 100 },
				{ minWeightG: 501, maxWeightG: 500, priceCents: 100 }
			])
		).not.toEqual([]);
		expect(
			validateRateGrid([
				{ minWeightG: 0, maxWeightG: 100, priceCents: 100 },
				{ minWeightG: 500, maxWeightG: 900, priceCents: 100 }
			])
		).toEqual([expect.stringContaining('trou de poids')]);
	});
});
