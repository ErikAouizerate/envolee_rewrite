import { describe, expect, it } from 'vitest';
import {
	absoluteUrl,
	breadcrumbJsonLd,
	metaDescription,
	serializeJsonLd,
	stripMarkdown,
	truncateText
} from './seo';

describe('seo', () => {
	it('nettoie le Markdown pour les meta descriptions', () => {
		expect(stripMarkdown('## Titre\n\nUn **miel** [de crû](/miels) !')).toBe(
			'Titre Un miel de crû !'
		);
	});

	it('tronque proprement sans couper les mots', () => {
		const text = 'mot '.repeat(60).trim();
		const truncated = truncateText(text, 40);
		expect(truncated.length).toBeLessThanOrEqual(40);
		expect(truncated.endsWith('…')).toBe(true);
		expect(truncated).not.toContain('mo…');
	});

	it('produit une meta description vide si la source est vide', () => {
		expect(metaDescription(null)).toBe('');
		expect(metaDescription('   ')).toBe('');
	});

	it('construit des URLs absolues', () => {
		expect(absoluteUrl('https://envolee.fr/', '/miels')).toBe('https://envolee.fr/miels');
		expect(absoluteUrl('https://envolee.fr', 'miels')).toBe('https://envolee.fr/miels');
		expect(absoluteUrl('https://envolee.fr', 'https://autre.test/x')).toBe(
			'https://autre.test/x'
		);
	});

	it('génère un fil d’Ariane JSON-LD', () => {
		const data = breadcrumbJsonLd('https://envolee.fr', [
			{ name: 'Accueil', path: '/' },
			{ name: 'Les miels', path: '/miels' }
		]);
		expect(data).toMatchObject({
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ position: 1, name: 'Accueil', item: 'https://envolee.fr/' },
				{ position: 2, name: 'Les miels', item: 'https://envolee.fr/miels' }
			]
		});
	});

	it('échappe les chevrons dans le JSON-LD', () => {
		expect(serializeJsonLd({ text: '</script>' })).not.toContain('</script>');
	});
});
