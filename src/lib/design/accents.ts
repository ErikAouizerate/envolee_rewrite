/**
 * Palette des miels, reprise des étiquettes peintes par la designeuse :
 * une tache d'aquarelle (« blob ») et une couleur d'encre par miel.
 */
export type AccentKey =
	| 'printemps'
	| 'acacia'
	| 'foret'
	| 'montagne'
	| 'haute-montagne'
	| 'bruyere';

export type Accent = {
	key: AccentKey | 'honey';
	label: string;
	/** Couleur de la tache d'aquarelle. */
	blob: string;
	/** Couleur du texte sur papier (version foncée, lisible). */
	text: string;
	/** Style de gribouillis à l'encre associé. */
	scribble: 'spiral' | 'zigzag' | 'hatch' | 'diag' | 'dense' | 'cross' | 'honey';
	seed: number;
};

export const ACCENTS: Record<AccentKey, Accent> = {
	printemps: {
		key: 'printemps',
		label: 'Printemps',
		blob: '#D2C993',
		text: '#5E5A2C',
		scribble: 'spiral',
		seed: 11
	},
	acacia: {
		key: 'acacia',
		label: 'Acacia',
		blob: '#E4573D',
		text: '#C2381F',
		scribble: 'zigzag',
		seed: 23
	},
	foret: {
		key: 'foret',
		label: 'Forêt',
		blob: '#9FB49A',
		text: '#31513A',
		scribble: 'hatch',
		seed: 37
	},
	montagne: {
		key: 'montagne',
		label: 'Montagne',
		blob: '#6E93A6',
		text: '#2A5A6E',
		scribble: 'diag',
		seed: 41
	},
	'haute-montagne': {
		key: 'haute-montagne',
		label: 'Haute montagne',
		blob: '#D8457E',
		text: '#B0275F',
		scribble: 'dense',
		seed: 53
	},
	bruyere: {
		key: 'bruyere',
		label: 'Bruyère',
		blob: '#B98BA9',
		text: '#7A4566',
		scribble: 'cross',
		seed: 67
	}
};

export const ACCENT_ORDER: AccentKey[] = [
	'printemps',
	'acacia',
	'foret',
	'montagne',
	'haute-montagne',
	'bruyere'
];

export const DEFAULT_ACCENT: Accent = {
	key: 'honey',
	label: 'Miel',
	blob: '#EFC65B',
	text: '#8A5A12',
	scribble: 'honey',
	seed: 5
};

/** Retourne l'accent correspondant à la clé, ou l'accent miel par défaut. */
export function getAccent(key?: string | null): Accent {
	if (key && key in ACCENTS) return ACCENTS[key as AccentKey];
	return DEFAULT_ACCENT;
}
