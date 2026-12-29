export interface PostSummary {
	slug: string;
	pathSegments: string[];
	title: string;
	date: string;
	tags: string[];
}

export interface SeriesGroupConfig {
	title: string;
	items: string[];
}

export interface SeriesConfig {
	title?: string;
	description?: string;
	groups?: SeriesGroupConfig[];
}

export interface FolderPostGroup<T extends PostSummary = PostSummary> {
	title: string;
	posts: T[];
}

interface PostMetaModule {
	metadata?: {
		title?: string;
		date?: string;
		tags?: string[];
	};
}

const seriesFiles = import.meta.glob<SeriesConfig>('#lib/posts/**/_series.json', {
	eager: true,
	import: 'default'
});

const seriesConfigMap = new Map<string, SeriesConfig>();
for (const [path, config] of Object.entries(seriesFiles)) {
	const relativePath = path.split('posts/')[1] || '';
	const folderPath = relativePath.replace(/\/?_series\.json$/, '');
	if (folderPath) {
		seriesConfigMap.set(folderPath, config);
	}
}

export function getSeriesConfig(folderPath: string): SeriesConfig | null {
	return seriesConfigMap.get(folderPath) ?? null;
}

function getSeriesItemKey(slug: string, folderPath: string): string {
	const prefix = `${folderPath}/`;
	return slug.startsWith(prefix) ? slug.slice(prefix.length) : slug;
}

function getSeriesOrderMap(folderPath: string): Map<string, number> {
	const map = new Map<string, number>();
	const config = getSeriesConfig(folderPath);
	if (!config?.groups) return map;

	let index = 0;
	for (const group of config.groups) {
		for (const item of group.items || []) {
			const cleanItem = item.trim().replace(/\.md$/, '');
			if (cleanItem && !map.has(cleanItem)) {
				map.set(cleanItem, index);
				index += 1;
			}
		}
	}
	return map;
}

export function groupFolderPosts<T extends PostSummary>(
	folderPath: string,
	posts: T[]
): FolderPostGroup<T>[] {
	const config = getSeriesConfig(folderPath);
	if (!config?.groups?.length) {
		return [{ title: '', posts }];
	}

	const postByKey = new Map<string, T>();
	for (const post of posts) {
		postByKey.set(getSeriesItemKey(post.slug, folderPath), post);
	}

	const usedKeys = new Set<string>();
	const result: FolderPostGroup<T>[] = [];

	for (const group of config.groups) {
		const groupPosts: T[] = [];
		for (const rawItem of group.items || []) {
			const key = rawItem.trim().replace(/\.md$/, '');
			const matched = postByKey.get(key);
			if (matched && !usedKeys.has(key)) {
				usedKeys.add(key);
				groupPosts.push(matched);
			}
		}
		if (groupPosts.length > 0) {
			result.push({ title: group.title, posts: groupPosts });
		}
	}

	const remaining = posts.filter((post) => !usedKeys.has(getSeriesItemKey(post.slug, folderPath)));
	if (remaining.length > 0) {
		result.push({ title: 'Other Posts', posts: remaining });
	}

	return result;
}

export function parsePostDate(dateStr?: string): number {
	if (!dateStr) return 0;
	const normalized = dateStr.trim().replaceAll('.', '-').replaceAll('/', '-');
	const parsed = Date.parse(normalized);
	return Number.isNaN(parsed) ? 0 : parsed;
}

export function getPostSlug(path: string): string {
	const relativePath = path.split('posts/')[1] || '';
	return relativePath.replace(/\.md$/, '');
}

let cachedPosts: PostSummary[] | null = null;

export function getAllPosts(): PostSummary[] {
	if (cachedPosts) return cachedPosts;

	const postMetaFiles = import.meta.glob('#lib/posts/**/*.md', {
		eager: true,
		import: 'metadata'
	}) as Record<string, PostMetaModule['metadata']>;

	cachedPosts = Object.entries(postMetaFiles).map(([path, metadata]) => {
		const slug = getPostSlug(path);
		const pathSegments = slug.split('/');
		return {
			slug,
			pathSegments,
			title: metadata?.title || pathSegments[pathSegments.length - 1],
			date: metadata?.date || '',
			tags: metadata?.tags || []
		};
	});

	return cachedPosts;
}

export function getAllFolders(postList: PostSummary[]): string[] {
	const folders = new Set<string>();
	for (const post of postList) {
		for (let i = 1; i < post.pathSegments.length; i++) {
			folders.add(post.pathSegments.slice(0, i).join('/'));
		}
	}
	return Array.from(folders);
}

export function sortPosts<T extends PostSummary>(postList: T[]): T[] {
	const folderLatestDateMap = new Map<string, number>();
	const folderOrderCache = new Map<string, Map<string, number>>();

	for (const post of postList) {
		if (post.pathSegments.length > 1) {
			const folderName = post.pathSegments[0];
			const time = parsePostDate(post.date);
			const existingTime = folderLatestDateMap.get(folderName) || 0;
			if (time > existingTime) {
				folderLatestDateMap.set(folderName, time);
			}
		}
	}

	const getOrderMap = (folderPath: string) => {
		let map = folderOrderCache.get(folderPath);
		if (!map) {
			map = getSeriesOrderMap(folderPath);
			folderOrderCache.set(folderPath, map);
		}
		return map;
	};

	return [...postList].sort((a, b) => {
		const isRootA = a.pathSegments.length === 1;
		const isRootB = b.pathSegments.length === 1;
		const folderA = isRootA ? '' : a.pathSegments.slice(0, -1).join('/');
		const folderB = isRootB ? '' : b.pathSegments.slice(0, -1).join('/');
		const topFolderA = isRootA ? '' : a.pathSegments[0];
		const topFolderB = isRootB ? '' : b.pathSegments[0];

		if (topFolderA !== topFolderB) {
			const timeA = isRootA ? parsePostDate(a.date) : folderLatestDateMap.get(topFolderA) || 0;
			const timeB = isRootB ? parsePostDate(b.date) : folderLatestDateMap.get(topFolderB) || 0;
			return timeB - timeA;
		}

		if (!isRootA && !isRootB && folderA === folderB) {
			const orderMap = getOrderMap(folderA);
			if (orderMap.size > 0) {
				const orderA = orderMap.get(getSeriesItemKey(a.slug, folderA));
				const orderB = orderMap.get(getSeriesItemKey(b.slug, folderB));
				if (orderA !== undefined && orderB !== undefined) return orderA - orderB;
				if (orderA !== undefined) return -1;
				if (orderB !== undefined) return 1;
			}
			const dateDiff = parsePostDate(b.date) - parsePostDate(a.date);
			if (dateDiff !== 0) return dateDiff;
			return a.title.localeCompare(b.title);
		}

		const dateDiff = parsePostDate(b.date) - parsePostDate(a.date);
		if (dateDiff !== 0) return dateDiff;

		return a.title.localeCompare(b.title);
	});
}
