/**
 * Action Svelte : apparition douce au défilement.
 * Sans JavaScript, le contenu reste visible (les attributs ne sont posés
 * qu'au montage côté navigateur).
 */
export function reveal(node: HTMLElement, options: { delay?: number } = {}) {
	node.setAttribute('data-reveal', '');
	if (options.delay) node.style.setProperty('--reveal-delay', `${options.delay}ms`);

	const reduced =
		typeof window !== 'undefined' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (reduced || typeof IntersectionObserver === 'undefined') {
		node.setAttribute('data-revealed', '');
		return {};
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.setAttribute('data-revealed', '');
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
	);

	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
		}
	};
}
