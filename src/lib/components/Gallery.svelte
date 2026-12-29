<script lang="ts">
	import { resolve } from '$app/paths';
	import { parsePostDate } from '#lib/utils/posts.ts';

	let { preview = false }: { preview?: boolean } = $props();

	interface GalleryMeta {
		Author?: string;
		author?: string;
		date?: string;
		Date?: string;
		description?: string;
		Description?: string;
	}

	interface GalleryItem {
		id: string;
		image: string;
		author: string;
		date: string;
		description: string;
	}

	const imageModules = import.meta.glob<string>(
		'#lib/gallery/*/*.{png,jpg,jpeg,webp,gif,avif,PNG,JPG,JPEG,WEBP,GIF,AVIF}',
		{ eager: true, import: 'default' }
	);

	const metaModules = import.meta.glob<GalleryMeta>('#lib/gallery/*/*.json', {
		eager: true,
		import: 'default'
	});

	function getFolderName(path: string): string {
		const normalized = path.replaceAll('\\', '/');
		const parts = normalized.split('/');
		const galleryIndex = parts.lastIndexOf('gallery');
		return galleryIndex !== -1 && parts[galleryIndex + 1] ? parts[galleryIndex + 1] : normalized;
	}

	const items: GalleryItem[] = (() => {
		const folders = new Map<string, { image?: string; meta?: GalleryMeta }>();

		for (const [path, src] of Object.entries(imageModules)) {
			const folder = getFolderName(path);
			const entry = folders.get(folder) ?? {};
			if (!entry.image) entry.image = src;
			folders.set(folder, entry);
		}

		for (const [path, meta] of Object.entries(metaModules)) {
			const folder = getFolderName(path);
			const entry = folders.get(folder) ?? {};
			if (!entry.meta) entry.meta = meta;
			folders.set(folder, entry);
		}

		const result: GalleryItem[] = [];
		for (const [folder, entry] of folders.entries()) {
			if (!entry.image) continue;
			const meta = entry.meta ?? {};
			result.push({
				id: folder,
				image: entry.image,
				author: String(meta.Author ?? meta.author ?? '').trim(),
				date: String(meta.date ?? meta.Date ?? '').trim(),
				description: String(meta.description ?? meta.Description ?? '').trim()
			});
		}

		return result.sort((a, b) => {
			const dateDiff = parsePostDate(b.date) - parsePostDate(a.date);
			if (dateDiff !== 0) return dateDiff;
			return a.id.localeCompare(b.id, 'zh-Hant');
		});
	})();

	let activeItem = $state<GalleryItem | null>(null);
	let lastFocusedEl: HTMLElement | null = null;
	let dialogEl = $state<HTMLDivElement | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);

	function openItem(item: GalleryItem, event?: MouseEvent) {
		lastFocusedEl = (event?.currentTarget as HTMLElement | null) ?? (document.activeElement as HTMLElement | null);
		activeItem = item;
	}

	function closeModal() {
		activeItem = null;
		const toRestore = lastFocusedEl;
		lastFocusedEl = null;
		if (toRestore && typeof toRestore.focus === 'function') {
			queueMicrotask(() => toRestore.focus());
		}
	}

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		queueMicrotask(() => {
			closeBtnEl?.focus();
		});

		return {
			destroy() {
				document.body.style.overflow = prevOverflow;
				node.remove();
			}
		};
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!activeItem) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			closeModal();
			return;
		}

		if (event.key === 'Tab' && dialogEl) {
			const focusable = Array.from(
				dialogEl.querySelectorAll<HTMLElement>(
					'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
				)
			);
			if (focusable.length === 0) {
				event.preventDefault();
				dialogEl.focus();
				return;
			}
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const current = document.activeElement as HTMLElement | null;

			if (event.shiftKey) {
				if (current === first || !dialogEl.contains(current)) {
					event.preventDefault();
					last.focus();
				}
			} else if (current === last || !dialogEl.contains(current)) {
				event.preventDefault();
				first.focus();
			}
		}
	}
	let previewWrapEl = $state<HTMLDivElement | null>(null);
	let isOverflowing = $state(false);

	function updateOverflow() {
		if (!preview || !previewWrapEl) {
			isOverflowing = false;
			return;
		}
		isOverflowing = previewWrapEl.scrollHeight > previewWrapEl.clientHeight + 2;
	}

	$effect(() => {
		if (!preview || !previewWrapEl) {
			isOverflowing = false;
			return;
		}
		const el = previewWrapEl;
		updateOverflow();

		const observer = new ResizeObserver(updateOverflow);
		observer.observe(el);

		return () => {
			observer.disconnect();
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="gallery-section">
	{#if items.length === 0}
		<div class="empty-card">
			<p class="empty-title">no image</p>
		</div>
	{:else}
		<div bind:this={previewWrapEl} class="gallery-wrap" class:is-preview={preview}>
			<div
				class="gallery-grid"
				class:single={items.length === 1}
				class:two={items.length === 2}
			>
				{#each items as item (item.id)}
					<button
						type="button"
						class="gallery-card"
						onclick={(e) => openItem(item, e)}
						aria-label={item.description || item.id}
					>
						<div class="image-frame">
							<img
								src={item.image}
								alt={item.description || item.id}
								loading="lazy"
								decoding="async"
								draggable="false"
								onload={updateOverflow}
							/>
							<span class="hover-overlay" aria-hidden="true">
								<span class="hover-label">OPEN ARTWORK</span>
							</span>
						</div>
					</button>
				{/each}
			</div>
			{#if preview && isOverflowing}
				<div class="preview-fade" aria-hidden="true"></div>
			{/if}
		</div>

		{#if preview}
			<div class="gallery-actions">
				<a href={resolve('/gallery')} class="all-btn">ALL</a>
			</div>
		{/if}
	{/if}
</section>

{#if activeItem}
	<div
		use:portal
		bind:this={dialogEl}
		class="lightbox-backdrop"
		role="dialog"
		aria-modal="true"
		aria-label={activeItem.description || activeItem.id}
		tabindex="-1"
		onclick={(e) => {
			if (e.target === e.currentTarget) closeModal();
		}}
		onkeydown={handleKeydown}
	>
		<div class="lightbox-panel">
			<button
				bind:this={closeBtnEl}
				type="button"
				class="close-btn"
				onclick={closeModal}
				aria-label="關閉預覽"
			>
				✕
			</button>
			<div class="lightbox-image-wrap">
				<img src={activeItem.image} alt={activeItem.description || activeItem.id} draggable="false" />
			</div>
			<div class="lightbox-info">
				{#if activeItem.author}
					<p class="info-author">By {activeItem.author}</p>
				{/if}
				{#if activeItem.date}
					<div class="info-field">
						<span class="info-label">date</span>
						<span class="info-date">{activeItem.date}</span>
					</div>
				{/if}
				{#if activeItem.description}
					<div class="info-field">
						<span class="info-label">note</span>
						<p class="lightbox-desc">{activeItem.description}</p>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.gallery-section {
		width: 100%;
		min-width: 0;
	}

	.gallery-wrap {
		position: relative;
		width: 100%;
	}

	.gallery-wrap.is-preview {
		max-height: 460px;
		overflow: hidden;
	}

	.preview-fade {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 96px;
		background: linear-gradient(to bottom, rgba(248, 250, 252, 0), var(--backgroundColor));
		pointer-events: none;
	}

	.gallery-actions {
		display: flex;
		justify-content: center;
		margin-top: 20px;
	}

	.all-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 8px 28px;
		border-radius: 999px;
		border: 1px solid var(--borderColor);
		background-color: var(--surfaceColor);
		color: var(--textSecondary);
		font-size: 0.88rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-decoration: none;
		box-shadow: var(--shadowSm);
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.all-btn:hover {
		background-color: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}

	.gallery-grid {
		column-count: 4;
		column-gap: 16px;
		width: 100%;
	}

	.gallery-grid.two {
		column-count: 2;
		max-width: 680px;
	}

	.gallery-grid.single {
		column-count: 1;
		max-width: 340px;
	}

	.gallery-card {
		appearance: none;
		text-align: left;
		font: inherit;
		color: inherit;
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: 0;
		margin: 0 0 16px 0;
		padding: 0;
		border: 1px solid #000000;
		border-radius: 0;
		background-color: var(--surfaceColor);
		box-shadow: var(--shadowSm);
		overflow: hidden;
		break-inside: avoid;
		page-break-inside: avoid;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		-webkit-touch-callout: none;
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
		transition: box-shadow 0.3s var(--easeOut);
	}

	.gallery-card:hover {
		box-shadow: var(--shadowHover);
	}

	.gallery-card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.image-frame {
		position: relative;
		overflow: hidden;
	}

	.image-frame img {
		display: block;
		max-width: 100%;
		max-height: 360px;
		width: auto;
		height: auto;
		pointer-events: none;
		-webkit-user-select: none;
		user-select: none;
		-webkit-user-drag: none;
		-webkit-touch-callout: none;
		-webkit-tap-highlight-color: transparent;
	}

	.hover-overlay {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 12px;
		background: rgba(15, 23, 42, 0.22);
		-webkit-backdrop-filter: blur(2.5px);
		backdrop-filter: blur(2.5px);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.25s ease;
	}

	.hover-label {
		color: #ffffff;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-align: center;
		text-shadow: 0 1px 8px rgba(15, 23, 42, 0.6);
		white-space: nowrap;
	}

	@media (hover: hover) and (pointer: fine) {
		.gallery-card:hover .hover-overlay {
			opacity: 1;
		}
	}

	.gallery-card:focus-visible .hover-overlay {
		opacity: 1;
	}

	.info-field {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
	}

	.info-label {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--silver);
		text-transform: uppercase;
	}

	.info-author {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 800;
		line-height: 1.25;
		letter-spacing: -0.02em;
		color: var(--textPrimary);
		overflow-wrap: break-word;
	}

	.info-date {
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--textPrimary);
		font-variant-numeric: tabular-nums;
	}

	.empty-card {
		padding: 32px 24px;
		border: 1px dashed #cbd5e1;
		border-radius: var(--radiusLg);
		background-color: var(--surfaceColor);
		text-align: center;
	}

	.empty-title {
		margin: 0;
		font-size: 0.98rem;
		font-weight: 600;
		color: var(--silver);
		letter-spacing: 0.04em;
	}

	.lightbox-backdrop {
		position: fixed;
		inset: 0;
		z-index: 2000;
		background: rgba(15, 23, 42, 0.65);
		-webkit-backdrop-filter: blur(6px);
		backdrop-filter: blur(6px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
	}

	.lightbox-panel {
		position: relative;
		width: min(1040px, 100%);
		max-height: 90vh;
		border-radius: var(--radiusLg);
		border: 1px solid var(--borderColor);
		background-color: var(--surfaceColor);
		box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
		overflow: hidden;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		align-items: stretch;
	}

	.close-btn {
		position: absolute;
		top: 12px;
		right: 12px;
		z-index: 1;
		width: 34px;
		height: 34px;
		border: 1px solid var(--borderColor);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.9);
		color: var(--textPrimary);
		font-size: 0.95rem;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: background-color 0.2s ease, border-color 0.2s ease;
	}

	.close-btn:hover {
		background: #ffffff;
		border-color: #cbd5e1;
	}

	.lightbox-image-wrap {
		background-color: #f8fafc;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 360px;
		max-height: 86vh;
		overflow: hidden;
		-webkit-user-select: none;
		user-select: none;
		-webkit-touch-callout: none;
		-webkit-tap-highlight-color: transparent;
	}

	.lightbox-image-wrap img {
		display: block;
		max-width: 100%;
		max-height: 86vh;
		width: auto;
		height: auto;
		object-fit: contain;
		-webkit-user-select: none;
		user-select: none;
		-webkit-user-drag: none;
		-webkit-touch-callout: none;
		-webkit-tap-highlight-color: transparent;
	}

	.lightbox-info {
		padding: 52px 24px 24px;
		border-left: 1px solid var(--borderColor);
		display: flex;
		flex-direction: column;
		gap: 18px;
		overflow-y: auto;
		max-height: 86vh;
	}

	.lightbox-desc {
		margin: 0;
		font-size: 0.94rem;
		line-height: 1.65;
		color: var(--textSecondary);
		white-space: pre-wrap;
		overflow-wrap: break-word;
	}

	@media (max-width: 1100px) {
		.gallery-grid {
			column-count: 3;
			column-gap: 14px;
		}
		.gallery-grid.two {
			column-count: 2;
		}
		.gallery-grid.single {
			column-count: 1;
		}
		.gallery-card {
			margin-bottom: 14px;
		}
		.lightbox-backdrop {
			padding: 12px;
		}
	}

	@media (max-width: 768px) {
		.lightbox-panel {
			grid-template-columns: minmax(0, 1fr);
		}
		.lightbox-image-wrap {
			min-height: 0;
			max-height: 55vh;
		}
		.lightbox-image-wrap img {
			max-height: 55vh;
		}
		.lightbox-info {
			border-left: none;
			border-top: 1px solid var(--borderColor);
			padding: 18px 20px 22px;
			gap: 14px;
			max-height: 35vh;
		}
	}

	@media (max-width: 640px) {
		.gallery-wrap.is-preview {
			max-height: 400px;
		}
		.gallery-grid,
		.gallery-grid.two {
			column-count: 2;
			column-gap: 12px;
		}
		.gallery-grid.single {
			column-count: 1;
		}
		.gallery-card {
			margin-bottom: 12px;
		}
		.image-frame img {
			max-height: 280px;
		}
	}
</style>
