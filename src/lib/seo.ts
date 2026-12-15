import { mediaSrc, type MediaInfo } from '$lib/media';

export const SITE_LOCALE = 'fr_FR';

const FALLBACK_IMAGE = '/brand/logo-sub.png';

/** Retire le balisage Markdown pour obtenir un texte propre (meta, JSON-LD). */
export function stripMarkdown(source: string | null | undefined): string {
	if (!source) return '';
	return source
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`([^`]*)`/g, '$1')
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/^\s*[-*+]\s+/gm, '')
		.replace(/^\s*\d+\.\s+/gm, '')
		.replace(/^\s*>\s?/gm, '')
		.replace(/[*_~]/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Tronque un texte propre à une longueur adaptée aux snippets (~158 caractères). */
export function truncateText(value: string, max = 158): string {
	const clean = value.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	const kept = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
	return `${kept.trimEnd()}…`;
}

/** Description meta : Markdown nettoyé puis tronqué. */
export function metaDescription(value: string | null | undefined, max = 158): string {
	return truncateText(stripMarkdown(value), max);
}

export function absoluteUrl(siteUrl: string, path: string): string {
	if (/^https?:\/\//i.test(path)) return path;
	const base = siteUrl.replace(/\/$/, '');
	return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function mediaImageUrl(
	siteUrl: string,
	media: MediaInfo | null | undefined
): string | null {
	if (!media) return null;
	return absoluteUrl(siteUrl, mediaSrc(media.filename, 1200));
}

export function fallbackImageUrl(siteUrl: string): string {
	return absoluteUrl(siteUrl, FALLBACK_IMAGE);
}

/** Sérialisation sûre pour un bloc `<script type="application/ld+json">`. */
export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function breadcrumbJsonLd(
	siteUrl: string,
	items: Array<{ name: string; path: string }>
): Record<string, unknown> {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(siteUrl, item.path)
		}))
	};
}
