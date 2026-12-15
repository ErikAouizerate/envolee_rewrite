/**
 * Adaptateurs transporteurs. Les tarifs et services sont gérés en base
 * (admin → Livraison) ; ce module ne gère que ce qui dépend du transporteur :
 * la création du bordereau et le suivi.
 *
 * Livreur « manuel » (défaut) : aucun appel API, le bordereau est édité chez
 * le transporteur et le numéro de suivi est saisi dans l'admin. C'est ce qui
 * permet de changer de livreur (Colissimo, Mondial Relay, Chronopost…) sans
 * toucher au code : il suffit d'ajouter un service et sa grille tarifaire.
 *
 * Pour automatiser plus tard (Boxtal, Sendcloud…), implémenter `Carrier` dans
 * un nouveau fichier, l'ajouter au registre ci-dessous et créer des services
 * avec son `id` dans l'admin.
 */
export type LabelRequest = {
	orderNumber: string;
	recipient: {
		name: string;
		line1: string;
		line2?: string;
		postalCode: string;
		city: string;
		country: string;
	};
	weightG: number;
};

export type LabelResult = {
	trackingNumber: string;
	trackingUrl?: string;
	labelUrl?: string;
};

export interface Carrier {
	readonly id: string;
	readonly label: string;
	/** Retourne null si le bordereau est édité manuellement. */
	createLabel?(request: LabelRequest): Promise<LabelResult | null>;
}

class ManualCarrier implements Carrier {
	readonly id = 'manual';
	readonly label = 'Bordereau manuel';
}

const registry = new Map<string, Carrier>([['manual', new ManualCarrier()]]);

export function getCarrier(id: string): Carrier | null {
	return registry.get(id) ?? null;
}

export function listCarriers(): Array<{ id: string; label: string }> {
	return [...registry.values()].map((carrier) => ({ id: carrier.id, label: carrier.label }));
}
