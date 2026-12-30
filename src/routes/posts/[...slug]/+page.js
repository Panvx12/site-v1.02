import { error } from '@sveltejs/kit';
import {
	getAllFolders,
	getAllPosts,
	getPostSlug,
	getSeriesConfig,
	groupFolderPosts,
	parsePostDate,
	sortPosts
} from '#lib/utils/posts.ts';

/**
 * @typedef {{
 *   default: import('svelte').Component;
 *   metadata: Record<string, any>;
 * }} PostModule
 */

const posts = import.meta.glob('#lib/posts/**/*.md');
const slugToPath = new Map(Object.keys(posts).map((path) => [getPostSlug(path), path]));
const sortedPosts = sortPosts(getAllPosts());
const allFolders = getAllFolders(sortedPosts);

export function entries() {
	const postEntries = Array.from(slugToPath.keys(), (slug) => ({ slug }));
	const folderEntries = allFolders.map((folderPath) => ({ slug: folderPath }));

	return [...postEntries, ...folderEntries];
}

export const prerender = true;

export async function load({ params }) {
	const slug = params.slug;
	const matchedPath = slugToPath.get(slug);

	if (matchedPath) {
		/** @type {PostModule} */
		const post = /** @type {PostModule} */ (await posts[matchedPath]());

		const currentPost = sortedPosts.find((item) => item.slug === slug);
		const parentFolder =
			currentPost && currentPost.pathSegments.length > 1
				? currentPost.pathSegments.slice(0, -1).join('/')
				: null;
		const parentFolderName =
			currentPost && currentPost.pathSegments.length > 1
				? currentPost.pathSegments[currentPost.pathSegments.length - 2]
				: null;
		const seriesConfig = parentFolder ? getSeriesConfig(parentFolder) : null;
		let prevPost = null;
		let nextPost = null;
		/** @type {Array<{ slug: string; title: string }>} */
		let folderPostsList = [];
		/** @type {Array<{ title: string; posts: Array<{ slug: string; title: string; date: string }> }>} */
		let folderGroups = [];

		// 僅在位於資料夾內的文章顯示同資料夾的上下篇與資料夾列表
		if (currentPost && parentFolder) {
			const folderPosts = sortedPosts.filter(
				(item) =>
					item.pathSegments.length > 1 &&
					item.pathSegments.slice(0, -1).join('/') === parentFolder
			);
			const currentIndex = folderPosts.findIndex((item) => item.slug === slug);

			folderPostsList = folderPosts.map((item) => ({
				slug: item.slug,
				title: item.title
			}));

			folderGroups = groupFolderPosts(parentFolder, folderPosts).map((group) => ({
				title: group.title,
				posts: group.posts.map((item) => ({
					slug: item.slug,
					title: item.title,
					date: item.date
				}))
			}));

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
			kind: 'post',
			currentSlug: slug,
			content: post.default,
			metadata: post.metadata,
			parentFolder,
			parentFolderName,
			seriesTitle: seriesConfig?.title || null,
			hasSeriesConfig: !!seriesConfig?.groups?.length,
			folderPosts: folderPostsList,
			folderGroups,
			prevPost,
			nextPost
		};
	}

	if (allFolders.includes(slug)) {
		const folderSegments = slug.split('/');
		const folderName = folderSegments[folderSegments.length - 1];
		const parentFolder = folderSegments.length > 1 ? folderSegments.slice(0, -1).join('/') : null;
		const seriesConfig = getSeriesConfig(slug);

		const childFolderSet = new Set();
		for (const f of allFolders) {
			const segs = f.split('/');
			if (
				segs.length === folderSegments.length + 1 &&
				segs.slice(0, folderSegments.length).join('/') === slug
			) {
				childFolderSet.add(f);
			}
		}

		const childFolders = Array.from(childFolderSet)
			.map((path) => {
				const segs = path.split('/');
				const folderPosts = sortedPosts.filter((p) => p.slug.startsWith(`${path}/`));
				const latestDate = folderPosts.reduce((max, p) => Math.max(max, parsePostDate(p.date)), 0);
				return { path, name: segs[segs.length - 1], count: folderPosts.length, latestDate };
			})
			.sort((a, b) => {
				if (b.latestDate !== a.latestDate) return b.latestDate - a.latestDate;
				return a.name.localeCompare(b.name, 'zh-Hant', { numeric: true });
			})
			.map(({ path, name, count }) => ({ path, name, count }));

		const childPosts = sortedPosts.filter(
			(item) =>
				item.pathSegments.length === folderSegments.length + 1 &&
				item.pathSegments.slice(0, -1).join('/') === slug
		);

		const folderGroups = groupFolderPosts(slug, childPosts);

		return {
			kind: 'folder',
			folderName,
			folderPath: slug,
			parentFolder,
			seriesTitle: seriesConfig?.title || null,
			seriesDescription: seriesConfig?.description || null,
			hasSeriesConfig: !!seriesConfig?.groups?.length,
			childFolders,
			childPosts,
			folderGroups
		};
	}

	error(404, `找不到頁面：${slug}`);
}
