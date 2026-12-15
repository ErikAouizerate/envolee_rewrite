import { describe, expect, it } from 'vitest';
import { definePage, pageDefaults, validatePageContent } from './content';

const page = definePage({
	key: 'test',
	label: 'Test',
	fields: {
		title: { type: 'text', label: 'Titre', max: 10 },
		image: { type: 'media', label: 'Photo' },
		section: {
			type: 'group',
			label: 'Section',
			fields: { body: { type: 'markdown', label: 'Texte' } }
		},
		items: {
			type: 'list',
			label: 'Éléments',
			max: 2,
			of: { type: 'group', label: 'Ligne', fields: { name: { type: 'text', label: 'Nom' } } }
		}
	}
});

describe('contenu éditorial', () => {
	it('produit des valeurs par défaut complètes', () => {
		expect(pageDefaults(page)).toEqual({
			title: '',
			image: null,
			section: { body: '' },
			items: []
		});
	});

	it('complète un contenu partiel avec les valeurs par défaut', () => {
		const result = validatePageContent(page, { title: 'Accueil', image: 3 });
		expect(result).toEqual({
			ok: true,
			data: {
				title: 'Accueil',
				image: 3,
				section: { body: '' },
				items: []
			}
		});
	});

	it('refuse les champs trop longs ou les images invalides', () => {
		const result = validatePageContent(page, { title: 'beaucoup trop long', image: -5 });
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.errors.length).toBeGreaterThanOrEqual(2);
		}
	});

	it('limite la taille des listes', () => {
		const result = validatePageContent(page, {
			items: [{ name: 'a' }, { name: 'b' }, { name: 'c' }]
		});
		expect(result.ok).toBe(false);
	});
});
