import { definePage } from '$lib/domain/content';

export const homePage = definePage({
	key: 'home',
	label: 'Page d’accueil',
	description: 'Bandeau, présentation et chiffres clés.',
	fields: {
		hero: {
			type: 'group',
			label: 'Bandeau du haut',
			fields: {
				title: { type: 'text', label: 'Titre', max: 70 },
				subtitle: { type: 'textarea', label: 'Sous-titre', max: 220 },
				image: { type: 'media', label: 'Photo de fond' }
			}
		},
		intro: { type: 'markdown', label: 'Texte de présentation' },
		figures: {
			type: 'list',
			label: 'Chiffres clés',
			help: 'Deux ou trois chiffres qui résument l’exploitation.',
			max: 3,
			of: {
				type: 'group',
				label: 'Chiffre',
				fields: {
					value: { type: 'text', label: 'Valeur', max: 20 },
					label: { type: 'text', label: 'Légende', max: 60 }
				}
			}
		},
		productsTitle: { type: 'text', label: 'Titre de la section miels', max: 80 },
		productsIntro: { type: 'textarea', label: 'Chapeau de la section miels', max: 240 },
		story: {
			type: 'group',
			label: 'Histoire',
			fields: {
				title: { type: 'text', label: 'Titre', max: 80 },
				body: { type: 'markdown', label: 'Texte' },
				image: { type: 'media', label: 'Photo' }
			}
		}
	}
});
