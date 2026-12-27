import { error } from '@sveltejs/kit';
import { sortPosts } from '#lib/utils/posts';

/**
 * @typedef {{
 *   default: import('svelte').Component;
 *   metadata: Record<string, any>;
 * }} PostModule
 */

/**
 * @typedef {{
 *   metadata?: {
 *     title?: string;
 *     date?: string;
 *     tags?: string[];
 *   };
 * }} PostMetaModule
 */

const posts = import.meta.glob('#lib/posts/**/*.md');
const postMetas = /** @type {Record<string, PostMetaModule>} */ (
	import.meta.glob('#lib/posts/**/*.md', { eager: true })
);

const sortedPosts = sortPosts(
	Object.entries(postMetas).map(([path, file]) => {
		const relativePath = path.split('posts/')[1] || '';
		const slug = relativePath.replace(/\.md$/, '');
		const pathSegments = slug.split('/');
		return {
			slug,
			pathSegments,
			title: file.metadata?.title || pathSegments[pathSegments.length - 1],
			date: file.metadata?.date || '',
			tags: file.metadata?.tags || []
		};
	})
);

export function entries() {
	return Object.keys(posts).map((path) => {
		const relativePath = path.split('posts/')[1] || '';

		return {
			slug: relativePath.replace(/\.md$/, '')
		};
	});
}

export const prerender = true;

export async function load({ params }) {
	const slug = params.slug;

	const matchedPath = Object.keys(posts).find((path) => {
		const relativePath = path.split('posts/')[1] || '';

		return relativePath.replace(/\.md$/, '') === slug;
	});

	if (!matchedPath) {
		error(404, `找不到文章：${slug}`);
	}

	/** @type {PostModule} */
	const post = /** @type {PostModule} */ (await posts[matchedPath]());

	const currentPost = sortedPosts.find((item) => item.slug === slug);
	let prevPost = null;
	let nextPost = null;

	// 僅在位於資料夾內的文章顯示同資料夾的上下篇
	if (currentPost && currentPost.pathSegments.length > 1) {
		const currentFolder = currentPost.pathSegments.slice(0, -1).join('/');
		const folderPosts = sortedPosts.filter(
			(item) =>
				item.pathSegments.length > 1 &&
				item.pathSegments.slice(0, -1).join('/') === currentFolder
		);
		const currentIndex = folderPosts.findIndex((item) => item.slug === slug);

		prevPost =
			currentIndex > 0
				? { slug: folderPosts[currentIndex - 1].slug, title: folderPosts[currentIndex - 1].title }
				: null;
		nextPost =
			currentIndex >= 0 && currentIndex < folderPosts.length - 1
				? { slug: folderPosts[currentIndex + 1].slug, title: folderPosts[currentIndex + 1].title }
				: null;
	}

	return {
		content: post.default,
		metadata: post.metadata,
		prevPost,
		nextPost
	};
}
