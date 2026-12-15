import { definePage } from '$lib/domain/content';

export const coursesPage = definePage({
	key: 'courses',
	label: 'Page « formations »',
	description: 'Offre de formations et stages.',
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
		intro: { type: 'markdown', label: 'Introduction' },
		courses: {
			type: 'list',
			label: 'Formations proposées',
			max: 6,
			of: {
				type: 'group',
				label: 'Formation',
				fields: {
					title: { type: 'text', label: 'Titre', max: 80 },
					body: { type: 'markdown', label: 'Description' },
					image: { type: 'media', label: 'Photo' },
					price: {
						type: 'text',
						label: 'Tarif (texte libre)',
						max: 40,
						placeholder: 'Ex. 80 € la journée'
					}
				}
			}
		},
		contactNote: { type: 'markdown', label: 'Note de bas de page' }
	}
});
