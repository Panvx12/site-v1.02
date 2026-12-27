import type { Action } from 'svelte/action';

export interface RevealOptions {
	delay?: number;
	threshold?: number;
	rootMargin?: string;
}

export const reveal: Action<HTMLElement, RevealOptions | undefined> = (node, options = {}) => {
	let delay = options.delay ?? 0;
	const threshold = options.threshold ?? 0.15;
	const rootMargin = options.rootMargin ?? '-12% 0px -12% 0px';

	node.classList.add('reveal');

	const prefersReduced =
		typeof window !== 'undefined' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (prefersReduced || typeof IntersectionObserver === 'undefined') {
		node.classList.add('visible');
		return {};
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					node.style.transitionDelay = delay > 0 ? `${delay}ms` : '';
					node.classList.add('visible');
				} else {
					node.style.transitionDelay = '';
					node.classList.remove('visible');
				}
			}
		},
		{ threshold, rootMargin }
	);

	observer.observe(node);

	return {
		update(newOptions = {}) {
			delay = newOptions.delay ?? 0;
		},
		destroy() {
			observer.disconnect();
		}
	};
};
