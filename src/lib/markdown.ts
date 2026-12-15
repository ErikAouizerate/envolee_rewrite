import { marked } from 'marked';

/**
 * Rend un Markdown simple en HTML. Le HTML brut est désactivé (les chevrons
 * sont échappés avant lecture) : seuls les titres, listes, gras, italiques et
 * liens écrits en Markdown sont produits.
 */
export function renderMarkdown(source: string | null | undefined): string {
	if (!source) return '';
	const safe = source.replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const html = marked.parse(safe, { async: false, gfm: true, breaks: false });
	return typeof html === 'string' ? html : '';
}
