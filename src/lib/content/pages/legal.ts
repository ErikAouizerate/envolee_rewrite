import { definePage } from '$lib/domain/content';

export const legalPage = definePage({
	key: 'legal',
	label: 'Pages légales',
	description: 'Mentions légales, CGV et politique de confidentialité.',
	fields: {
		mentionsLegales: { type: 'markdown', label: 'Mentions légales' },
		cgv: { type: 'markdown', label: 'Conditions générales de vente' },
		confidentialite: { type: 'markdown', label: 'Politique de confidentialité' }
	}
});
