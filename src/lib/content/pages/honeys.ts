import { definePage } from '$lib/domain/content';

export const honeysPage = definePage({
	key: 'honeys',
	label: 'Page « Les miels »',
	description: 'En-tête de la page catalogue.',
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
