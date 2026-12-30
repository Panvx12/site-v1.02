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

function compareLabels(a: string, b: string): number {
	return a.localeCompare(b, 'zh-Hant', { numeric: true });
}

export function parsePostDate(dateStr?: string): number {
	if (!dateStr) return 0;
	const normalized = dateStr.trim().replaceAll('.', '-').replaceAll('/', '-');
	const dateMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(normalized);
	if (dateMatch) {
		const year = Number(dateMatch[1]);
		const month = Number(dateMatch[2]);
		const day = Number(dateMatch[3]);
		if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
			return Date.UTC(year, month - 1, day);
		}
		return 0;
	}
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

	// 記錄每一層資料夾（含巢狀子資料夾）各自最新的文章日期
	for (const post of postList) {
		const time = parsePostDate(post.date);
		for (let i = 1; i < post.pathSegments.length; i++) {
			const folderPath = post.pathSegments.slice(0, i).join('/');
			const existingTime = folderLatestDateMap.get(folderPath) || 0;
			if (time > existingTime) {
				folderLatestDateMap.set(folderPath, time);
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
		const maxDepth = Math.max(a.pathSegments.length, b.pathSegments.length);

		// 從最外層往下找第一個不同的路徑節點，以支援任意層數的資料夾日期排序
		for (let depth = 0; depth < maxDepth; depth++) {
			const segA = a.pathSegments[depth];
			const segB = b.pathSegments[depth];
			if (segA === segB) continue;

			const isLeafA = depth === a.pathSegments.length - 1;
			const isLeafB = depth === b.pathSegments.length - 1;

			// 兩者位於同一個資料夾內時，優先套用 _series.json 的自訂順序
			if (isLeafA && isLeafB && depth > 0) {
				const folderPath = a.pathSegments.slice(0, depth).join('/');
				const orderMap = getOrderMap(folderPath);
				if (orderMap.size > 0) {
					const orderA = orderMap.get(getSeriesItemKey(a.slug, folderPath));
					const orderB = orderMap.get(getSeriesItemKey(b.slug, folderPath));
					if (orderA !== undefined && orderB !== undefined) return orderA - orderB;
					if (orderA !== undefined) return -1;
					if (orderB !== undefined) return 1;
				}
			}

			const timeA = isLeafA
				? parsePostDate(a.date)
				: folderLatestDateMap.get(a.pathSegments.slice(0, depth + 1).join('/')) || 0;
			const timeB = isLeafB
				? parsePostDate(b.date)
				: folderLatestDateMap.get(b.pathSegments.slice(0, depth + 1).join('/')) || 0;

			if (timeB !== timeA) return timeB - timeA;

			const labelA = isLeafA ? a.title : segA || '';
			const labelB = isLeafB ? b.title : segB || '';
			return compareLabels(labelA, labelB);
		}

		const dateDiff = parsePostDate(b.date) - parsePostDate(a.date);
		if (dateDiff !== 0) return dateDiff;

		return compareLabels(a.title, b.title);
	});
}
