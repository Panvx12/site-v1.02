<script>
	import { resolve } from '$app/paths';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();
	let ContentComponent = $derived(data.kind === 'post' ? data.content : null);
	let readProgress = $state(0);
	let progressVisible = $state(false);
	/** @type {Array<{ id: string; text: string; level: number }>} */
	let tocItems = $state([]);
	let tocOpen = $state(false);
	let folderOpen = $state(false);
	let hasFolderNav = $derived(
		data.kind === 'post' && !!data.parentFolder && (data.folderPosts?.length || 0) > 0
	);
	let hasSidebar = $derived(tocItems.length >= 2 || hasFolderNav);

	$effect(() => {
		if (data.kind !== 'post' || !data.content) {
			readProgress = 0;
			progressVisible = false;
			tocItems = [];
			tocOpen = false;
			folderOpen = false;
			return;
		}
		tocOpen = false;
		folderOpen = false;

		const article = document.querySelector('.content article');
		if (!article) return;

		const buildToc = () => {
			const headings = Array.from(article.querySelectorAll('h2, h3'));
			const usedIds = new Set();
			/** @type {Array<{ id: string; text: string; level: number }>} */
			const items = [];

			headings.forEach((heading, index) => {
				const text = (heading.textContent || '').trim();
				if (!text) return;

				let id = heading.id?.trim();
				if (!id) {
					const slug = text
						.toLowerCase()
						.replace(/[^\p{L}\p{N}\s-]/gu, '')
						.trim()
						.replace(/\s+/g, '-');
					id = slug ? `sec-${slug}` : `sec-${index}`;
				}

				let uniqueId = id;
				let suffix = 1;
				while (usedIds.has(uniqueId)) {
					uniqueId = `${id}-${suffix}`;
					suffix += 1;
				}
				usedIds.add(uniqueId);
				heading.id = uniqueId;

				items.push({
					id: uniqueId,
					text,
					level: heading.tagName === 'H3' ? 3 : 2
				});
			});

			tocItems = items;
		};

		let rafId = 0;
		let hideTimer = 0;
		const updateProgress = () => {
			rafId = 0;
			const rect = article.getBoundingClientRect();
			const articleTop = rect.top + window.scrollY;
			const maxScrollY = Math.max(
				document.documentElement.scrollHeight - window.innerHeight,
				0
			);
			const endScrollY = Math.min(
				Math.max(articleTop + article.scrollHeight - window.innerHeight, articleTop),
				maxScrollY
			);
			const totalScrollable = endScrollY - articleTop;

			if (maxScrollY <= 0 || totalScrollable <= 0 || window.scrollY >= maxScrollY - 2) {
				readProgress = 100;
				return;
			}

			const scrolled = window.scrollY - articleTop;
			readProgress = Math.min(100, Math.max(0, (scrolled / totalScrollable) * 100));
		};
		const showProgressTemporarily = () => {
			if (!progressVisible) progressVisible = true;
			if (hideTimer) window.clearTimeout(hideTimer);
			hideTimer = window.setTimeout(() => {
				progressVisible = false;
			}, 1500);
		};
		const onScroll = () => {
			showProgressTemporarily();
			if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
		};
		const onResize = () => {
			if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
		};

		buildToc();
		updateProgress();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onResize, { passive: true });

		const setupCopyButtons = () => {
			const codeBlocks = article.querySelectorAll('pre');

			codeBlocks.forEach((pre) => {
				if (pre.parentElement?.classList.contains('pre-wrapper')) return;

				const wrapper = document.createElement('div');
				wrapper.className = 'pre-wrapper';

				pre.parentNode?.insertBefore(wrapper, pre);
				wrapper.appendChild(pre);

				const button = document.createElement('button');
				button.className = 'copy-btn';
				button.type = 'button';
				button.textContent = 'Copy';

				button.addEventListener('click', async () => {
					const textToCopy = pre.textContent || '';

					try {
						await navigator.clipboard.writeText(textToCopy);
						button.textContent = 'Copied';
						button.classList.add('copied');
					} catch (err) {
						console.error('Copy Failed:', err);
						button.textContent = 'Failed';
					} finally {
						window.setTimeout(() => {
							button.textContent = 'Copy';
							button.classList.remove('copied');
						}, 2000);
					}
				});

				wrapper.appendChild(button);
			});
		};

		const setupTableWrappers = () => {
			const tables = article.querySelectorAll('table');

			tables.forEach((table) => {
				if (table.parentElement?.classList.contains('table-wrapper')) return;

				const wrapper = document.createElement('div');
				wrapper.className = 'table-wrapper';

				table.parentNode?.insertBefore(wrapper, table);
				wrapper.appendChild(table);
			});
		};

		setupCopyButtons();
		setupTableWrappers();

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onResize);
			if (rafId) window.cancelAnimationFrame(rafId);
			if (hideTimer) window.clearTimeout(hideTimer);
		};
	});
</script>

<svelte:head>
	{#if data.kind === 'folder'}
		<title>鬆餅官方網站 | {data.seriesTitle || data.folderName}</title>
	{/if}
</svelte:head>

{#if data.kind === 'post'}
	<div class="reading-progress-track" class:visible={progressVisible} aria-hidden="true">
		<div class="reading-progress-bar" style="width: {readProgress}%;"></div>
	</div>
{/if}

<section class="content">
	{#if data.kind === 'folder'}
		<div class="folder-page">
			<div class="article-top-bar">
				{#if data.parentFolder}
					<a href={resolve('/posts/[...slug]', { slug: data.parentFolder })} class="back-btn">
						← Folder
					</a>
				{:else}
					<a href={resolve('/posts')} class="back-btn">← Posts</a>
				{/if}
			</div>

			<div class="folder-heading">
				<h1>{data.seriesTitle || data.folderName}</h1>
				<p class="folder-annotation">
					// {data.hasSeriesConfig ? 'Series' : 'Folder'} · {(data.childFolders?.length || 0) + (data.childPosts?.length || 0)} {(data.childFolders?.length || 0) + (data.childPosts?.length || 0) === 1 ? 'item' : 'items'}
				</p>
				{#if data.seriesDescription}
					<p class="series-description">{data.seriesDescription}</p>
				{/if}
			</div>

			{#if (data.childFolders?.length || 0) > 0}
				<ul class="folder-list">
					{#each data.childFolders || [] as folder (folder.path)}
						<li>
							<a href={resolve('/posts/[...slug]', { slug: folder.path })} class="folder-item-link">
								<span class="item-icon" aria-hidden="true">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
										<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
									</svg>
								</span>
								<span class="item-title">{folder.name}</span>
								<span class="item-meta">{folder.count} {folder.count === 1 ? 'post' : 'posts'} →</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}

			{#if data.hasSeriesConfig && (data.folderGroups?.length || 0) > 0}
				<div class="series-groups">
					{#each data.folderGroups || [] as group (group.title)}
						<div class="series-group">
							{#if group.title}
								<h2 class="series-group-title">{group.title}</h2>
							{/if}
							<ul class="folder-list">
								{#each group.posts as post (post.slug)}
									<li>
										<a href={resolve('/posts/[...slug]', { slug: post.slug })} class="folder-item-link">
											<span class="item-icon" aria-hidden="true">
												<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
													<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
													<polyline points="14 2 14 8 20 8" />
													<line x1="16" y1="13" x2="8" y2="13" />
													<line x1="16" y1="17" x2="8" y2="17" />
												</svg>
											</span>
											<span class="item-title">{post.title}</span>
											{#if post.date}
												<span class="item-meta">{post.date}</span>
											{/if}
										</a>
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			{:else}
				<ul class="folder-list">
					{#each data.childPosts || [] as post (post.slug)}
						<li>
							<a href={resolve('/posts/[...slug]', { slug: post.slug })} class="folder-item-link">
								<span class="item-icon" aria-hidden="true">
									<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
										<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
										<polyline points="14 2 14 8 20 8" />
										<line x1="16" y1="13" x2="8" y2="13" />
										<line x1="16" y1="17" x2="8" y2="17" />
									</svg>
								</span>
								<span class="item-title">{post.title}</span>
								{#if post.date}
									<span class="item-meta">{post.date}</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{:else}
		<div class="post-layout" class:has-toc={hasSidebar}>
			<div class="post-main">
				<article>
					<div class="article-top-bar">
						{#if data.parentFolder}
							<a href={resolve('/posts/[...slug]', { slug: data.parentFolder })} class="back-btn">
								← {data.parentFolderName}
							</a>
						{:else}
							<a href={resolve('/posts')} class="back-btn">← Posts</a>
						{/if}
					</div>
					<div class="meta">
						<h1>{data.metadata?.title || 'unknown'}</h1>
						<p>Author: {data.metadata?.author || 'anonymous'}</p>
						<p>Date: {data.metadata?.date || 'unknown'}</p>
						<div>
							<span>Tags: </span>
							<span>{data.metadata?.tags?.join(', ') || 'unknown'}</span>
						</div>
					</div>
					<hr />
					{#if ContentComponent}
						<ContentComponent />
					{:else}
						<p>Not Found</p>
					{/if}

					{#if data.prevPost || data.nextPost}
						<nav class="post-nav" aria-label="Post navigation">
							{#if data.prevPost}
								<a href={resolve('/posts/[...slug]', { slug: data.prevPost.slug })} class="post-nav-card prev">
									<span class="nav-label">← Previous</span>
									<span class="nav-title">{data.prevPost.title}</span>
								</a>
							{/if}
							{#if data.nextPost}
								<a href={resolve('/posts/[...slug]', { slug: data.nextPost.slug })} class="post-nav-card next">
									<span class="nav-label">Next →</span>
									<span class="nav-title">{data.nextPost.title}</span>
								</a>
							{/if}
						</nav>
					{/if}
				</article>
			</div>
			{#if hasSidebar}
				<div class="toc-aside" class:has-both={tocItems.length >= 2 && hasFolderNav}>
					{#if tocItems.length >= 2}
						<aside class="toc-card" class:open={tocOpen} aria-label="文章目錄">
							<button
								type="button"
								class="toc-toggle"
								aria-expanded={tocOpen}
								onclick={() => (tocOpen = !tocOpen)}
							>
								<span class="toc-title">目錄</span>
								<span class="toc-chevron" aria-hidden="true">›</span>
							</button>
							<p class="toc-heading">目錄</p>
							<nav class="toc-nav" aria-label="文章目錄">
								<ul class="toc-list">
									{#each tocItems as item (item.id)}
										<li class="toc-item" class:sub={item.level === 3}>
											<a href={`#${item.id}`} class="toc-link" onclick={() => (tocOpen = false)}>
												{item.text}
											</a>
										</li>
									{/each}
								</ul>
							</nav>
						</aside>
					{/if}
					{#if hasFolderNav}
						<aside class="toc-card folder-nav-card" class:open={folderOpen} aria-label="同資料夾文章">
							<button
								type="button"
								class="toc-toggle"
								aria-expanded={folderOpen}
								onclick={() => (folderOpen = !folderOpen)}
							>
								<span class="toc-title">{data.seriesTitle || data.parentFolderName}</span>
								<span class="toc-chevron" aria-hidden="true">›</span>
							</button>
							<p class="toc-heading">{data.seriesTitle || data.parentFolderName}</p>
							<nav class="toc-nav" aria-label="同資料夾文章">
								{#if data.hasSeriesConfig && (data.folderGroups?.length || 0) > 0}
									<div class="folder-nav-groups">
										{#each data.folderGroups || [] as group (group.title)}
											<div class="folder-nav-group">
												{#if group.title}
													<p class="folder-group-label">{group.title}</p>
												{/if}
												<ul class="folder-nav-list">
													{#each group.posts as item (item.slug)}
														<li>
															<a
																href={resolve('/posts/[...slug]', { slug: item.slug })}
																class="folder-nav-link"
																class:active={item.slug === data.currentSlug}
																aria-current={item.slug === data.currentSlug ? 'page' : undefined}
																onclick={() => (folderOpen = false)}
															>
																{item.title}
															</a>
														</li>
													{/each}
												</ul>
											</div>
										{/each}
									</div>
								{:else}
									<ul class="folder-nav-list">
										{#each data.folderPosts || [] as item (item.slug)}
											<li>
												<a
													href={resolve('/posts/[...slug]', { slug: item.slug })}
													class="folder-nav-link"
													class:active={item.slug === data.currentSlug}
													aria-current={item.slug === data.currentSlug ? 'page' : undefined}
													onclick={() => (folderOpen = false)}
												>
													{item.title}
												</a>
											</li>
										{/each}
									</ul>
								{/if}
							</nav>
						</aside>
					{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.reading-progress-track {
		position: fixed;
		bottom: 24px;
		left: 50%;
		transform: translateX(-50%);
		width: min(260px, 60vw);
		height: 3px;
		z-index: 1200;
		border-radius: 999px;
		background: rgba(148, 163, 184, 0.25);
		overflow: hidden;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.65s ease;
	}
	.reading-progress-track.visible {
		opacity: 1;
		transition: opacity 0.2s ease;
	}
	.reading-progress-bar {
		height: 100%;
		border-radius: 999px;
		background-color: var(--accent);
		transition: width 0.08s linear;
	}

	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 24px;
		margin: 28px auto 60px;
		padding: 0 20px;
		width: min(100%, var(--maxContentWidth));
	}

	.post-layout {
		width: 100%;
		display: flex;
		justify-content: center;
	}
	.post-layout.has-toc {
		display: grid;
		grid-template-columns: minmax(0, 860px) 240px;
		gap: 24px;
		justify-content: center;
		align-items: start;
	}
	.post-main {
		display: flex;
		flex-direction: column;
		gap: 24px;
		width: min(100%, 860px);
		min-width: 0;
	}
	.post-layout.has-toc .post-main {
		width: 100%;
	}

	article {
		padding: 32px 40px 36px;
		width: 100%;
		background: var(--surfaceColor);
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		box-shadow: var(--shadowSm);
		color: var(--textSecondary);
		line-height: 1.75;
		overflow-wrap: break-word;
	}

	.article-top-bar {
		margin-bottom: 18px;
	}
	.back-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 14px;
		border-radius: 999px;
		border: 1px solid var(--borderColor);
		background: #f8fafc;
		color: var(--textSecondary);
		font-size: 0.88rem;
		font-weight: 500;
		text-decoration: none;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}
	.back-btn:hover {
		background: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}

	.toc-aside {
		position: sticky;
		top: 120px;
		display: flex;
		flex-direction: column;
		gap: 18px;
		align-items: stretch;
	}
	.toc-card:not(.folder-nav-card) {
		overflow-y: auto;
		max-height: calc(100vh - 144px);
	}
	.toc-aside.has-both .toc-card:not(.folder-nav-card) {
		max-height: min(58vh, 520px);
	}
	.folder-nav-card {
		overflow: visible;
		max-height: none;
		flex-shrink: 0;
	}
	.toc-card {
		padding: 18px 16px;
		background: var(--surfaceColor);
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		box-shadow: var(--shadowSm);
	}
	.toc-toggle {
		display: none;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 12px 16px;
		border: none;
		background: transparent;
		font-family: inherit;
		font-size: 0.9rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--textPrimary);
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}
	.toc-toggle:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}
	.toc-chevron {
		font-size: 1rem;
		line-height: 1;
		color: var(--silver);
		transition:
			transform 0.2s var(--easeOut),
			color 0.2s ease;
	}
	.toc-card.open .toc-chevron {
		transform: rotate(90deg);
		color: var(--accent);
	}
	.toc-heading {
		margin: 0 0 10px;
		padding: 0 8px 8px;
		border-bottom: 1px solid var(--borderColor);
		color: var(--textPrimary);
		font-size: 0.88rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		overflow-wrap: break-word;
	}
	.toc-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.toc-link {
		position: relative;
		display: block;
		padding: 5px 8px 5px 16px;
		border-radius: var(--radiusSm);
		color: var(--textSecondary);
		font-size: 0.88rem;
		text-decoration: none;
		line-height: 1.45;
		overflow-wrap: break-word;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}
	.toc-link::before {
		content: '•';
		position: absolute;
		left: 6px;
		top: 5px;
		color: var(--accent);
		font-size: 0.85rem;
		line-height: 1.45;
	}
	.toc-item.sub .toc-link {
		padding-left: 28px;
		font-size: 0.83rem;
		color: var(--silver);
	}
	.toc-item.sub .toc-link::before {
		content: '◦';
		left: 17px;
		color: var(--silver);
	}
	.toc-link:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}
	.folder-nav-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.folder-nav-link {
		display: block;
		padding: 6px 10px;
		border-left: 2px solid transparent;
		border-radius: 0 var(--radiusSm) var(--radiusSm) 0;
		color: var(--textSecondary);
		font-size: 0.86rem;
		line-height: 1.45;
		text-decoration: none;
		overflow-wrap: break-word;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}
	.folder-nav-link:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}
	.folder-nav-link.active {
		background: var(--accentSoft);
		border-left-color: var(--accent);
		color: var(--accent);
		font-weight: 700;
	}
	.folder-nav-groups {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.folder-group-label {
		margin: 0 0 4px;
		padding: 0 10px;
		color: var(--silver);
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.06em;
	}

	article :global(h2) {
		font-weight: 700;
		font-size: 1.35rem;
		color: var(--textPrimary);
		margin-top: 28px;
		margin-bottom: 10px;
		letter-spacing: -0.01em;
		scroll-margin-top: 112px;
	}
	article :global(h3) {
		font-weight: 600;
		font-size: 1.1rem;
		color: var(--textPrimary);
		margin-top: 22px;
		margin-bottom: 8px;
		scroll-margin-top: 112px;
	}
	article :global(p) {
		margin: 10px 0;
	}
	article :global(hr) {
		border: none;
		height: 1px;
		background: var(--borderColor);
		margin: 20px 0 24px;
	}
	article :global(ul) {
		list-style: none;
		margin: 10px 0;
		padding-left: 0;
	}
	article :global(ul > li) {
		position: relative;
		padding-left: 16px;
		margin: 4px 0;
	}
	article :global(ul > li::before) {
		content: '›';
		position: absolute;
		left: 0;
		color: var(--accent);
		font-weight: 700;
	}
	article :global(ol) {
		margin: 10px 0;
		padding-left: 1.4rem;
	}
	article :global(ol > li) {
		margin: 4px 0;
		padding-left: 4px;
	}
	article :global(ol > li::marker) {
		color: var(--accent);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	article :global(blockquote) {
		margin: 18px 0;
		padding: 12px 18px;
		border-left: 3px solid var(--accent);
		border-radius: 0 var(--radiusSm) var(--radiusSm) 0;
		background-color: var(--accentSoft);
		color: var(--textSecondary);
	}
	article :global(blockquote > p) {
		margin: 4px 0;
	}
	article :global(p a),
	article :global(li a),
	article :global(td a),
	article :global(blockquote a) {
		color: var(--accent);
		text-decoration: underline;
		text-decoration-color: rgba(37, 99, 235, 0.35);
		text-underline-offset: 3px;
		transition: color 0.2s ease, text-decoration-color 0.2s ease;
	}
	article :global(p a:hover),
	article :global(li a:hover),
	article :global(td a:hover),
	article :global(blockquote a:hover) {
		color: #1d4ed8;
		text-decoration-color: #1d4ed8;
	}
	article :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 18px auto;
		border-radius: 10px;
		border: 1px solid var(--borderColor);
	}
	/* Markdown Code Block Style */
	article :global(pre) {
		background-color: #f8fafc;
		border: 1px solid var(--borderColor);
		border-radius: 10px;
		padding: 16px 18px;
		overflow-x: auto;
		margin: 0;
	}
	article :global(pre)::-webkit-scrollbar {
		height: 4px;
	}
	article :global(pre code) {
		font-family:
			ui-monospace,
			SFMono-Regular,
			SF Mono,
			Menlo,
			Consolas,
			Liberation Mono,
			monospace;
		font-size: 0.9rem;
		line-height: 1.55;
		color: #1e293b;
	}
	article :global(:not(pre) > code) {
		background-color: #f1f5f9;
		color: #1e293b;
		padding: 0.2em 0.45em;
		border-radius: 6px;
		font-size: 86%;
	}
	article :global(.pre-wrapper) {
		position: relative;
		margin: 18px 0;
	}
	article :global(.copy-btn) {
		position: absolute;
		top: 10px;
		right: 10px;
		padding: 4px 10px;
		font-size: 0.75rem;
		font-weight: 500;
		font-family: inherit;
		color: var(--textSecondary);
		background-color: #ffffff;
		border: 1px solid var(--borderColor);
		border-radius: 6px;
		cursor: pointer;
		opacity: 0.45;
		transition:
			opacity 0.2s ease,
			background-color 0.2s ease,
			color 0.2s ease,
			border-color 0.2s ease;
		z-index: 2;
	}
	article :global(.pre-wrapper:hover .copy-btn),
	article :global(.copy-btn:focus) {
		opacity: 1;
	}
	article :global(.copy-btn:hover) {
		background-color: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}
	article :global(.copy-btn.copied) {
		color: #15803d;
		border-color: #86efac;
		background-color: #f0fdf4;
		opacity: 1;
	}
	@media (hover: none) {
		article :global(.copy-btn) {
			opacity: 1;
		}
	}

	/* 表格外層負責水平捲動，table 本身保持標準 display: table */
	article :global(.table-wrapper) {
		width: 100%;
		overflow-x: auto;
		margin: 1.5rem 0;
		border: 1px solid var(--borderColor);
		border-radius: 10px;
		background-color: #ffffff;
	}
	article :global(.table-wrapper table) {
		margin: 0;
		border: none;
		border-radius: 0;
	}
	article :global(table) {
		display: table;
		width: 100%;
		border-collapse: collapse;
		margin: 1.5rem 0;
		font-size: 0.94rem;
		background-color: #ffffff;
	}
	article :global(th),
	article :global(td) {
		padding: 11px 14px;
		border-bottom: 1px solid var(--borderColor);
		text-align: left;
		vertical-align: top;
	}
	article :global(th) {
		background-color: #f8fafc;
		font-weight: 600;
		color: var(--textPrimary);
		white-space: nowrap;
	}
	article :global(tbody tr:last-child td) {
		border-bottom: none;
	}
	article :global(tbody tr:hover td) {
		background-color: #f8fafc;
	}

	.meta {
		p {
			margin: 4px 0;
			color: var(--silver);
			font-size: 0.9rem;
		}
		h1 {
			width: fit-content;
			margin: 0 auto 14px;
			color: var(--textPrimary);
			font-weight: 800;
			font-size: 1.75rem;
			letter-spacing: -0.02em;
			text-align: center;
			overflow-wrap: break-word;
		}
	}

	.post-nav {
		display: flex;
		justify-content: space-between;
		gap: 14px;
		margin-top: 40px;
		padding-top: 24px;
		border-top: 1px solid var(--borderColor);
	}
	.post-nav-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		flex: 1;
		max-width: calc(50% - 7px);
		padding: 14px 18px;
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusMd);
		background: #f8fafc;
		text-decoration: none;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease;
	}
	.post-nav-card.next {
		margin-left: auto;
		text-align: right;
		align-items: flex-end;
	}
	.post-nav-card:hover {
		background: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
	}
	.nav-label {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--silver);
	}
	.post-nav-card:hover .nav-label {
		color: var(--accent);
	}
	.nav-title {
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--textPrimary);
		line-height: 1.4;
		overflow-wrap: break-word;
	}

	.folder-page {
		padding: 32px 40px 36px;
		width: min(100%, 860px);
		background: var(--surfaceColor);
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		box-shadow: var(--shadowSm);
	}
	.folder-heading {
		margin-bottom: 20px;
		padding-bottom: 18px;
		border-bottom: 1px solid var(--borderColor);
	}
	.folder-heading h1 {
		margin: 0;
		color: var(--textPrimary);
		font-size: clamp(1.6rem, 3.5vw, 2.2rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1.2;
		overflow-wrap: break-word;
	}
	.folder-annotation {
		margin: 8px 0 0 0;
		color: var(--silver);
		font-size: 0.92rem;
		font-weight: 500;
		letter-spacing: 0.04em;
		font-variant-numeric: tabular-nums;
	}
	.series-description {
		margin: 10px 0 0 0;
		color: var(--textSecondary);
		font-size: 0.95rem;
		line-height: 1.6;
	}
	.series-groups {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.series-group-title {
		margin: 0 0 8px;
		padding: 0 14px 6px;
		border-bottom: 1px solid var(--borderColor);
		color: var(--textPrimary);
		font-size: 0.96rem;
		font-weight: 700;
		letter-spacing: 0.02em;
	}
	.folder-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.folder-item-link {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 11px 14px;
		border-radius: var(--radiusSm);
		text-decoration: none;
		color: var(--textSecondary);
		font-size: 0.96rem;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}
	.folder-item-link:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}
	.item-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: var(--silver);
		transition: color 0.2s ease;
	}
	.folder-item-link:hover .item-icon {
		color: var(--accent);
	}
	.item-title {
		min-width: 0;
		overflow-wrap: break-word;
		font-weight: 500;
	}
	.item-meta {
		margin-left: auto;
		flex-shrink: 0;
		font-size: 0.82rem;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 1100px) {
		.post-layout.has-toc {
			grid-template-columns: minmax(0, 1fr);
		}
		.toc-aside {
			position: static;
			max-height: none;
			overflow: visible;
			order: -1;
		}
		.toc-card {
			padding: 0;
			overflow: hidden;
		}
		.toc-card:not(.folder-nav-card),
		.toc-aside.has-both .toc-card:not(.folder-nav-card) {
			max-height: none;
			overflow-y: visible;
		}
		.toc-heading {
			display: none;
		}
		.toc-toggle {
			display: flex;
		}
		.toc-nav {
			display: none;
			padding: 8px 12px 12px;
			border-top: 1px solid var(--borderColor);
		}
		.toc-card.open .toc-nav {
			display: block;
		}
		article,
		.folder-page {
			padding: 24px 20px;
			width: 100%;
		}
		.post-main {
			width: 100%;
		}
	}

	@media (max-width: 640px) {
		.content {
			padding: 0 16px;
			gap: 18px;
		}
		.post-main {
			gap: 18px;
		}
		article,
		.folder-page {
			padding: 20px 16px;
		}
		.post-nav {
			flex-direction: column;
		}
		.post-nav-card {
			max-width: 100%;
		}
		.post-nav-card.next {
			margin-left: 0;
			text-align: left;
			align-items: flex-start;
		}
	}
</style>
