import { definePage } from '$lib/domain/content';

export const farmingPage = definePage({
	key: 'farming',
	label: 'Page « élevage »',
	description: 'Élevage de reines et sélection de colonies.',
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
		sections: {
			type: 'list',
			label: 'Sections',
			help: 'Une image et un texte par section, dans l’ordre d’affichage.',
			max: 5,
			of: {
				type: 'group',
				label: 'Section',
				fields: {
					title: { type: 'text', label: 'Titre', max: 80 },
					body: { type: 'markdown', label: 'Texte' },
					image: { type: 'media', label: 'Photo' }
				}
			}
		}
	}
});
