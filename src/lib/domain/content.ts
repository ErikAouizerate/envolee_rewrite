import { z } from 'zod';

/**
 * Contenu éditable « en place » : la mise en page vit dans les composants
 * Svelte, l'apiculteur ne remplit que des champs déclarés ici.
 */
export type FieldDef =
	| { type: 'text'; label: string; help?: string; max?: number; placeholder?: string }
	| { type: 'textarea'; label: string; help?: string; max?: number; placeholder?: string }
	| { type: 'markdown'; label: string; help?: string; max?: number }
	| { type: 'media'; label: string; help?: string }
	| { type: 'group'; label: string; help?: string; fields: FieldMap }
	| { type: 'list'; label: string; help?: string; max?: number; of: FieldDef };

export type FieldMap = Record<string, FieldDef>;

export type PageDef = {
	key: string;
	label: string;
	description?: string;
	fields: FieldMap;
};

export function definePage<T extends PageDef>(def: T): T {
	return def;
}

export function fieldDefault(field: FieldDef): unknown {
	switch (field.type) {
		case 'text':
		case 'textarea':
		case 'markdown':
			return '';
		case 'media':
			return null;
		case 'group':
			return Object.fromEntries(
				Object.entries(field.fields).map(([key, def]) => [key, fieldDefault(def)])
			);
		case 'list':
			return [];
	}
}

export function pageDefaults(page: PageDef): Record<string, unknown> {
	return Object.fromEntries(
		Object.entries(page.fields).map(([key, def]) => [key, fieldDefault(def)])
	);
}

function fieldSchema(field: FieldDef): z.ZodTypeAny {
	switch (field.type) {
		case 'text':
			return z
				.string()
				.default('')
				.refine((v) => !field.max || v.length <= field.max, {
					message: `${field.label} : ${field.max} caractères maximum`
				});
		case 'textarea':
		case 'markdown':
			return z
				.string()
				.default('')
				.refine((v) => !field.max || v.length <= field.max, {
					message: `${field.label} : ${field.max} caractères maximum`
				});
		case 'media':
			return z.union([z.number().int().positive(), z.null()]).default(null);
		case 'group':
			return z.object(groupShape(field.fields)).prefault({});
		case 'list': {
			const item = fieldSchema(field.of);
			const arr = z.array(item).max(field.max ?? 24);
			return arr.prefault([]);
		}
	}
}

function groupShape(fields: FieldMap): Record<string, z.ZodTypeAny> {
	return Object.fromEntries(Object.entries(fields).map(([key, def]) => [key, fieldSchema(def)]));
}

export type ValidationResult =
	| { ok: true; data: Record<string, unknown> }
	| { ok: false; errors: string[] };

/**
 * Valide et complète un contenu de page avec les valeurs par défaut.
 */
export function validatePageContent(page: PageDef, raw: unknown): ValidationResult {
	const schema = z.object(groupShape(page.fields));
	const result = schema.safeParse(raw ?? {});
	if (result.success) {
		return { ok: true, data: result.data as Record<string, unknown> };
	}
	return {
		ok: false,
		errors: result.error.issues.map((issue) => {
			const path = issue.path.join(' › ');
			return path ? `${path} : ${issue.message}` : issue.message;
		})
	};
}
