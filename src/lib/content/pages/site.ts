import { definePage } from '$lib/domain/content';

/**
 * Réglages globaux du site. Les clés de champs sont référencées dans les
 * composants : ajouter un champ ici + une ligne dans le composant suffit.
 */
export const sitePage = definePage({
	key: 'site',
	label: 'Identité du site',
	description: 'Nom de la marque, coordonnées et pied de page.',
	fields: {
		brandName: { type: 'text', label: 'Nom de la marque', max: 40, placeholder: "L'Envolée" },
		tagline: {
			type: 'text',
			label: 'Accroche courte',
			max: 90,
			help: 'Affichée sous le nom dans l’en-tête et le pied de page.'
		},
		contactEmail: { type: 'text', label: 'Email de contact', max: 120 },
		phone: { type: 'text', label: 'Téléphone (optionnel)', max: 40 },
		location: {
			type: 'text',
			label: 'Localisation',
			max: 120,
			help: 'Par exemple : Parc Naturel Régional des Pyrénées Ariégeoises'
		},
		footerNote: { type: 'textarea', label: 'Note du pied de page', max: 240 }
	}
});
