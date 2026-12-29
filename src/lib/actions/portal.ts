import type { Action } from 'svelte/action';

export interface PortalOptions {
	onMount?: () => void;
}

export const portal: Action<HTMLElement, PortalOptions | undefined> = (node, options) => {
	document.body.appendChild(node);
	const prevOverflow = document.body.style.overflow;
	document.body.style.overflow = 'hidden';

	if (options?.onMount) {
		queueMicrotask(options.onMount);
	}

	return {
		destroy() {
			document.body.style.overflow = prevOverflow;
			node.remove();
		}
	};
};
