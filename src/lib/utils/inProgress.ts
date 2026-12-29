export interface ProgressTask {
	title: string;
	done?: boolean;
	subtasks?: ProgressTask[];
}

export interface ProgressProjectRaw {
	title: string;
	status: string;
	description?: string;
	tasks?: ProgressTask[];
}

export interface ProgressTaskResolved {
	title: string;
	done: boolean;
	doneCount: number;
	totalCount: number;
	subtasks: ProgressTaskResolved[];
}

export interface ProgressProject {
	id: string;
	title: string;
	status: string;
	description: string;
	doneCount: number;
	totalCount: number;
	progress: number;
	tasks: ProgressTaskResolved[];
}

const projectModules = import.meta.glob<ProgressProjectRaw>('#lib/in-progress/*.json', {
	eager: true,
	import: 'default'
});

function resolveTask(task: ProgressTask): ProgressTaskResolved {
	const children = Array.isArray(task.subtasks) ? task.subtasks.map(resolveTask) : [];

	if (children.length > 0) {
		const doneCount = children.reduce((sum, child) => sum + child.doneCount, 0);
		const totalCount = children.reduce((sum, child) => sum + child.totalCount, 0);
		return {
			title: task.title,
			done: doneCount === totalCount,
			doneCount,
			totalCount,
			subtasks: children
		};
	}

	const isDone = Boolean(task.done);
	return {
		title: task.title,
		done: isDone,
		doneCount: isDone ? 1 : 0,
		totalCount: 1,
		subtasks: []
	};
}

let cachedProjects: ProgressProject[] | null = null;

export function getProgressProjects(): ProgressProject[] {
	if (cachedProjects) return cachedProjects;

	cachedProjects = Object.entries(projectModules)
		.sort(([a], [b]) => a.localeCompare(b, 'en'))
		.map(([path, raw]) => {
			const id = path.split('/').pop()?.replace(/\.json$/i, '') || raw.title;
			const tasks = Array.isArray(raw.tasks) ? raw.tasks.map(resolveTask) : [];
			const doneCount = tasks.reduce((sum, task) => sum + task.doneCount, 0);
			const totalCount = tasks.reduce((sum, task) => sum + task.totalCount, 0);
			const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

			return {
				id,
				title: raw.title,
				status: raw.status,
				description: raw.description || '',
				doneCount,
				totalCount,
				progress,
				tasks
			};
		});

	return cachedProjects;
}
