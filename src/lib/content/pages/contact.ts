import { definePage } from '$lib/domain/content';

export const contactPage = definePage({
	key: 'contact',
	label: 'Page « contact »',
	description: 'Texte d’introduction du formulaire de contact.',
	fields: {
		hero: {
			type: 'group',
			label: 'En-tête',
			fields: {
				title: { type: 'text', label: 'Titre', max: 70 },
				subtitle: { type: 'textarea', label: 'Sous-titre', max: 220 },
				image: { type: 'media', label: 'Photo de fond' }
			}
		},
		intro: { type: 'markdown', label: 'Introduction' }
	}
});
