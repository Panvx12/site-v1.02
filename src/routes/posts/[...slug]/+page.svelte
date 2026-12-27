<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import GiscusComments from '#lib/components/GiscusComments.svelte';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	let ContentComponent = $derived(data.content);

	onMount(() => {
		const article = document.querySelector('.content article');

		if (!article) return;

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

						setTimeout(() => {
							button.textContent = 'Copy';
							button.classList.remove('copied');
						}, 2000);
					} catch (err) {
						console.error('Copy Failed:', err);
						button.textContent = 'Failed';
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

		const observer = new MutationObserver(() => {
			setupCopyButtons();
			setupTableWrappers();
		});

		observer.observe(article, {
			childList: true,
			subtree: true
		});

		return () => {
			observer.disconnect();
		};
	});
</script>

<section class="content">
	<article>
		<div class="article-top-bar">
			<a href={resolve('/posts')} class="back-btn">← 返回文章列表</a>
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
			<nav class="post-nav" aria-label="文章上下篇導覽">
				{#if data.prevPost}
					<a href={resolve('/posts/[...slug]', { slug: data.prevPost.slug })} class="post-nav-card prev">
						<span class="nav-label">← 上一篇</span>
						<span class="nav-title">{data.prevPost.title}</span>
					</a>
				{/if}
				{#if data.nextPost}
					<a href={resolve('/posts/[...slug]', { slug: data.nextPost.slug })} class="post-nav-card next">
						<span class="nav-label">下一篇 →</span>
						<span class="nav-title">{data.nextPost.title}</span>
					</a>
				{/if}
			</nav>
		{/if}
	</article>
	<div class="comments">
		<GiscusComments />
	</div>
</section>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 24px;
		margin: 28px auto 60px;
		padding: 0 20px;
		width: min(100%, var(--maxContentWidth));
	}

	article {
		padding: 32px 40px 36px;
		width: min(100%, 860px);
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

	article :global(h2) {
		font-weight: 700;
		font-size: 1.35rem;
		color: var(--textPrimary);
		margin-top: 28px;
		margin-bottom: 10px;
		letter-spacing: -0.01em;
	}
	article :global(h3) {
		font-weight: 600;
		font-size: 1.1rem;
		color: var(--textPrimary);
		margin-top: 22px;
		margin-bottom: 8px;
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
		opacity: 0;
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

	.comments {
		width: min(100%, 860px);
	}
	:global(blockquote) {
		margin: 1.2rem 0;
		padding: 12px 16px;
		border-left: 4px solid var(--accent);
		border-radius: 0 10px 10px 0;
		color: var(--textSecondary);
		background-color: var(--accentSoft);
	}

	@media (max-width: 1100px) {
		article {
			padding: 24px 20px;
			width: 100%;
		}
		.comments {
			width: 100%;
		}
	}

	@media (max-width: 640px) {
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
