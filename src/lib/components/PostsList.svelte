<script lang="ts">
	import { resolve } from '$app/paths';
	import { sortPosts, type PostSummary } from '#lib/utils/posts';

	interface PostFile {
		metadata?: {
			title?: string;
			date?: string;
			tags?: string[];
		};
	}

	// all posts data
	const postFiles = import.meta.glob('#lib/posts/**/*.md', { eager: true }) as Record<
		string,
		PostFile
	>;
	const posts: PostSummary[] = Object.entries(postFiles).map(([path, file]) => {
		const relativePath = path.split('posts/')[1] || '';
		const slug = relativePath.replace('.md', '');
		const pathSegments = slug.split('/');
		return {
			slug,
			pathSegments,
			title: file.metadata?.title || pathSegments[pathSegments.length - 1],
			date: file.metadata?.date || '',
			tags: file.metadata?.tags || []
		};
	});

	// get all unique tags from posts and transform to a set
	const allTags = $derived(Array.from(new Set(posts.flatMap((post) => post.tags))));

	// state for selected tag and filtered posts
	let selectedTag = $state<string | null>(null);

	let filteredPosts = $derived(
		sortPosts(
			selectedTag ? posts.filter((post) => post.tags.includes(selectedTag as string)) : posts
		)
	);

	let fileTree = $derived(getFileTree(filteredPosts));
	// state for open folders in the file tree
	let openFolders = $state<Record<string, boolean>>({});

	// helper function to build a nested file tree structure from the flat list of posts
	function getFileTree(postList: PostSummary[]) {
		const tree: Record<string, any> = {};
		postList.forEach((post) => {
			let current = tree;
			post.pathSegments.forEach((part, index) => {
				const isFile = index === post.pathSegments.length - 1;
				if (isFile) {
					current[part] = { type: 'file', post };
				} else {
					current[part] = current[part] || { type: 'folder', children: {} };
					current = current[part].children;
				}
			});
		});
		return tree;
	}
	// function to toggle the open/closed state of a folder in the file tree
	function toggleFolder(path: string) {
		openFolders[path] = !openFolders[path];
	}
</script>

<!-- Recursively display the contents of folders and files -->
{#snippet renderTree(subTree: Record<string, any>, currentPath = '')}
	<ul class="file-tree-list">
		{#each Object.entries(subTree) as [name, node]}
			{@const fullPath = currentPath ? `${currentPath}/${name}` : name}

			<li class="tree-item">
				{#if node.type === 'folder'}
					<!-- folders -->
					<button type="button" class="folder-header" onclick={() => toggleFolder(fullPath)}>
						<span class="icon">{openFolders[fullPath] ? '📂' : '📁'}</span>
						<span class="name">{name}</span>
						<span class="arrow" class:open={openFolders[fullPath]}>▶</span>
					</button>

					{#if openFolders[fullPath]}
						<div class="folder-content">
							{@render renderTree(node.children, fullPath)}
						</div>
					{/if}
				{:else}
					<!-- files -->
					<a href={resolve('/posts/[...slug]', { slug: node.post.slug })} class="file-link">
						<span class="icon">📄</span>
						<span class="name">{node.post.title}</span>
						{#if node.post.date}
							<span class="date">{node.post.date}</span>
						{/if}
					</a>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<section class="posts-container">
	<div class="explorer-sidebar">
		{@render renderTree(fileTree)}
	</div>
	<div class="tag-panel">
		<p class="tag-heading">// TAGS</p>
		<div class="tag-list">
			<button
				class="tag-btn"
				class:active={selectedTag === null}
				onclick={() => (selectedTag = null)}
			>
				ALL ({posts.length})
			</button>
			{#each allTags as tag}
				<button
					class="tag-btn"
					class:active={selectedTag === tag}
					onclick={() => (selectedTag = tag)}
				>
					{tag}
				</button>
			{/each}
		</div>
	</div>
</section>

<style>
	.posts-container {
		width: 100%;
		margin: 10px auto;
		display: grid;
		grid-template-columns: 1fr 280px;
		gap: 24px;
		align-items: start;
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
			color 0.2s ease,
			transform 0.2s var(--easeOut);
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
		padding-left: 18px;
		margin: 0.25rem 0;
	}

	/* Disable indentation for the top-level `file-tree-list` */
	.explorer-sidebar > .file-tree-list {
		padding-left: 0;
	}

	.tree-item {
		margin: 4px 0;
	}

	.folder-header {
		display: flex;
		align-items: center;
		width: 100%;
		background: none;
		border: none;
		font: inherit;
		text-align: left;
		gap: 8px;
		cursor: pointer;
		padding: 9px 12px;
		border-radius: var(--radiusSm);
		user-select: none;
		font-weight: 600;
		color: var(--textPrimary);
		transition: background-color 0.2s ease, transform 0.2s var(--easeOut);
	}

	.folder-header:hover {
		background: #f1f5f9;
	}

	.arrow {
		font-size: 0.65rem;
		color: var(--silver);
		margin-left: auto;
		transition: transform 0.25s var(--easeOut);
	}
	.arrow.open {
		transform: rotate(90deg);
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
			color 0.2s ease,
			transform 0.2s var(--easeOut);
	}

	.file-link:hover {
		background: var(--accentSoft);
		color: var(--accent);
	}

	.date {
		margin-left: auto;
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
