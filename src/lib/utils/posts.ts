export interface PostSummary {
	slug: string;
	pathSegments: string[];
	title: string;
	date: string;
	tags: string[];
}

export function sortPosts<T extends PostSummary>(postList: T[]): T[] {
	const folderLatestDateMap = new Map<string, number>();

	for (const post of postList) {
		if (post.pathSegments.length > 1) {
			const folderName = post.pathSegments[0];
			const time = post.date ? new Date(post.date).getTime() || 0 : 0;
			const existingTime = folderLatestDateMap.get(folderName) || 0;
			if (time > existingTime) {
				folderLatestDateMap.set(folderName, time);
			}
		}
	}

	return [...postList].sort((a, b) => {
		const isRootA = a.pathSegments.length === 1;
		const isRootB = b.pathSegments.length === 1;
		const folderA = isRootA ? '' : a.pathSegments[0];
		const folderB = isRootB ? '' : b.pathSegments[0];

		if (folderA !== folderB) {
			const timeA = isRootA
				? a.date
					? new Date(a.date).getTime() || 0
					: 0
				: folderLatestDateMap.get(folderA) || 0;
			const timeB = isRootB
				? b.date
					? new Date(b.date).getTime() || 0
					: 0
				: folderLatestDateMap.get(folderB) || 0;
			return timeB - timeA;
		}

		if (!isRootA && !isRootB) {
			return a.title.localeCompare(b.title);
		}

		const timeA = a.date ? new Date(a.date).getTime() || 0 : 0;
		const timeB = b.date ? new Date(b.date).getTime() || 0 : 0;
		const dateDiff = timeB - timeA;
		if (dateDiff !== 0) return dateDiff;

		return a.title.localeCompare(b.title);
	});
}
