<script lang="ts">
	import { resolve } from '$app/paths';
	import { getAllPosts, sortPosts, type PostSummary } from '#lib/utils/posts.ts';

	let { preview = false }: { preview?: boolean } = $props();

	const PREVIEW_LIMIT = 5;

	const posts: PostSummary[] = getAllPosts();

	const allTags = Array.from(new Set(posts.flatMap((post) => post.tags)));

	let selectedTag = $state<string | null>(null);

	const filteredPosts = $derived(
		sortPosts(
			!preview && selectedTag ? posts.filter((post) => post.tags.includes(selectedTag as string)) : posts
		)
	);

	type FolderEntry = { kind: 'folder'; path: string; name: string; count: number };
	type PostEntry = { kind: 'post'; post: PostSummary };
	type ListEntry = FolderEntry | PostEntry;

	const visibleEntries = $derived.by((): ListEntry[] => {
		const folders = new Map<string, FolderEntry>();
		const rootPosts: PostEntry[] = [];

		for (const post of filteredPosts) {
			if (post.pathSegments.length > 1) {
				const folderName = post.pathSegments[0];
				const existing = folders.get(folderName);
				if (existing) {
					existing.count += 1;
				} else {
					folders.set(folderName, { kind: 'folder', path: folderName, name: folderName, count: 1 });
				}
			} else {
				rootPosts.push({ kind: 'post', post });
			}
		}

		const combined: ListEntry[] = [...folders.values(), ...rootPosts];
		return preview ? combined.slice(0, PREVIEW_LIMIT) : combined;
	});
</script>

<div class="posts-section">
	<section class="posts-container" class:is-preview={preview}>
		<div class="explorer-sidebar">
			<ul class="file-tree-list">
				{#each visibleEntries as entry (entry.kind === 'folder' ? entry.path : entry.post.slug)}
					<li class="tree-item">
						{#if entry.kind === 'folder'}
							<a href={resolve('/posts/[...slug]', { slug: entry.path })} class="folder-header">
								<span class="icon" aria-hidden="true">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
										<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
									</svg>
								</span>
								<span class="name">{entry.name}</span>
								<span class="folder-meta">{entry.count} {entry.count === 1 ? 'post' : 'posts'}</span>
								<span class="arrow" aria-hidden="true">→</span>
							</a>
						{:else}
							<a href={resolve('/posts/[...slug]', { slug: entry.post.slug })} class="file-link">
								<span class="icon" aria-hidden="true">
									<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
										<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
										<polyline points="14 2 14 8 20 8" />
										<line x1="16" y1="13" x2="8" y2="13" />
										<line x1="16" y1="17" x2="8" y2="17" />
									</svg>
								</span>
								<span class="name">{entry.post.title}</span>
								{#if entry.post.date}
									<span class="date">{entry.post.date}</span>
								{/if}
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		</div>

		{#if !preview}
			<div class="tag-panel">
				<p class="tag-heading">// TAGS</p>
				<div class="tag-list">
					<button
						type="button"
						class="tag-btn"
						class:active={selectedTag === null}
						aria-pressed={selectedTag === null}
						onclick={() => (selectedTag = null)}
					>
						ALL ({posts.length})
					</button>
					{#each allTags as tag (tag)}
						<button
							type="button"
							class="tag-btn"
							class:active={selectedTag === tag}
							aria-pressed={selectedTag === tag}
							onclick={() => (selectedTag = tag)}
						>
							{tag}
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</section>

	{#if preview}
		<div class="posts-actions">
			<a href={resolve('/posts')} class="all-btn">ALL</a>
		</div>
	{/if}
</div>

<style>
	.posts-section {
		width: 100%;
		min-width: 0;
	}

	.posts-actions {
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

	.posts-container {
		width: 100%;
		margin: 10px auto 0;
		display: grid;
		grid-template-columns: 1fr 280px;
		gap: 24px;
		align-items: start;
	}

	.posts-container.is-preview {
		grid-template-columns: 1fr;
	}

	.tag-panel {
		background: var(--surfaceColor);
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		padding: 20px;
		box-shadow: var(--shadowSm);
	}
	.tag-heading {
		margin: 0 0 12px 0;
		color: var(--silver);
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.1em;
	}
	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.tag-btn {
		border: 1px solid var(--borderColor);
		background: #f8fafc;
		padding: 5px 12px;
		border-radius: 999px;
		font: inherit;
		font-size: 0.84rem;
		font-weight: 500;
		color: var(--textSecondary);
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}
	.tag-btn:hover {
		background: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}
	.tag-btn.active {
		color: #ffffff;
		background: var(--accent);
		border-color: var(--accent);
	}

	.explorer-sidebar {
		height: fit-content;
		min-width: 0;
		max-width: 100%;
		background: var(--surfaceColor);
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		padding: 16px;
		box-shadow: var(--shadowSm);
	}
	.file-tree-list {
		list-style: none;
		padding-left: 0;
		margin: 0;
	}

	.tree-item {
		margin: 4px 0;
	}

	.folder-header {
		display: flex;
		align-items: center;
		width: 100%;
		gap: 8px;
		padding: 10px 12px;
		border-radius: var(--radiusSm);
		text-decoration: none;
		font-weight: 600;
		color: var(--textPrimary);
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}

	.folder-header:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}

	.folder-meta {
		margin-left: auto;
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: var(--silver);
		transition: color 0.2s ease;
	}
	.folder-header:hover .icon,
	.file-link:hover .icon {
		color: var(--accent);
	}

	.arrow {
		font-size: 0.85rem;
		color: var(--silver);
		flex-shrink: 0;
		transition: color 0.2s ease;
	}
	.folder-header:hover .arrow {
		color: var(--accent);
	}

	.file-link {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 9px 12px;
		border-radius: var(--radiusSm);
		color: var(--textSecondary);
		text-decoration: none;
		font-size: 0.94rem;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}

	.file-link:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}

	.name {
		min-width: 0;
		overflow-wrap: break-word;
	}

	.date {
		margin-left: auto;
		flex-shrink: 0;
		font-size: 0.8rem;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 1100px) {
		.posts-container {
			width: 100%;
			grid-template-columns: 1fr;
			gap: 16px;
		}
		.tag-panel {
			order: -1;
		}
	}
</style>
