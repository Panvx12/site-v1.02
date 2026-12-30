<script lang="ts">
	import { getProgressProjects, type ProgressProject } from '#lib/utils/inProgress.ts';
	import { portal } from '#lib/actions/portal.ts';

	const projects = getProgressProjects();
	let activeItem = $state<ProgressProject | null>(null);
	let lastFocusedEl: HTMLElement | null = null;
	let dialogEl = $state<HTMLDivElement | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let sectionEl = $state<HTMLElement | null>(null);
	let barsVisible = $state(false);
	let displayValues = $state<number[]>(projects.map(() => 0));

	$effect(() => {
		const el = sectionEl;
		if (!el) return;

		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (prefersReduced || typeof IntersectionObserver === 'undefined') {
			barsVisible = true;
			displayValues = projects.map((p) => p.progress);
			return;
		}

		let rafId = 0;
		const duration = 2000;
		const stagger = 200;

		const stopAnimation = () => {
			if (rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
		};

		const startCountUp = () => {
			stopAnimation();
			displayValues = projects.map(() => 0);
			const startTime = performance.now();

			const tick = (now: number) => {
				let allDone = true;
				displayValues = projects.map((project, index) => {
					const elapsed = now - startTime - index * stagger;
					if (elapsed <= 0) {
						allDone = false;
						return 0;
					}
					const t = Math.min(1, elapsed / duration);
					if (t < 1) allDone = false;
					const eased = 1 - Math.pow(1 - t, 3);
					return project.progress * eased;
				});

				if (!allDone) {
					rafId = window.requestAnimationFrame(tick);
				} else {
					rafId = 0;
				}
			};

			rafId = window.requestAnimationFrame(tick);
		};

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						if (!barsVisible) {
							barsVisible = true;
							startCountUp();
						}
					} else {
						stopAnimation();
						barsVisible = false;
						displayValues = projects.map(() => 0);
					}
				}
			},
			{ threshold: 0.1 }
		);

		observer.observe(el);
		return () => {
			stopAnimation();
			observer.disconnect();
		};
	});

	function openItem(item: ProgressProject, event?: MouseEvent) {
		lastFocusedEl =
			(event?.currentTarget as HTMLElement | null) ??
			(document.activeElement as HTMLElement | null);
		activeItem = item;
	}

	function closeModal() {
		activeItem = null;
		const toRestore = lastFocusedEl;
		lastFocusedEl = null;
		if (toRestore && typeof toRestore.focus === 'function') {
			queueMicrotask(() => toRestore.focus());
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!activeItem) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			closeModal();
			return;
		}

		if (event.key === 'Tab' && dialogEl) {
			const focusable = Array.from(
				dialogEl.querySelectorAll<HTMLElement>(
					'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
				)
			);
			if (focusable.length === 0) {
				event.preventDefault();
				dialogEl.focus();
				return;
			}
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const current = document.activeElement as HTMLElement | null;

			if (event.shiftKey) {
				if (current === first || !dialogEl.contains(current)) {
					event.preventDefault();
					last.focus();
				}
			} else if (current === last || !dialogEl.contains(current)) {
				event.preventDefault();
				first.focus();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<section bind:this={sectionEl} class="progress-section" aria-label="專案開發進度">
	{#each projects as item, index (item.id)}
		<button
			type="button"
			class="progress-row-btn"
			onclick={(e) => openItem(item, e)}
			aria-haspopup="dialog"
			aria-label={`查看 ${item.title} 進度文件`}
		>
			<span class="status-group">
				<span class="status-dot" aria-hidden="true"></span>
				<span class="badge">{item.status}</span>
			</span>

			<span class="title">{item.title}</span>

			<span class="progress-meter" aria-label={`進度 ${item.progress}%`}>
				<span class="progress-bar-container">
					<span class="progress-bar" style="width: {displayValues[index]}%;"></span>
				</span>
				<span class="progress-value">{Math.round(displayValues[index])}%</span>
			</span>
		</button>
	{/each}
</section>

{#if activeItem}
	<div
		use:portal={{ onMount: () => closeBtnEl?.focus() }}
		bind:this={dialogEl}
		class="doc-backdrop"
		role="dialog"
		aria-modal="true"
		aria-label={`${activeItem.title} 進度文件`}
		tabindex="-1"
		onclick={(e) => {
			if (e.target === e.currentTarget) closeModal();
		}}
		onkeydown={handleKeydown}
	>
		<article class="doc-sheet">
			<button
				bind:this={closeBtnEl}
				type="button"
				class="doc-close-btn"
				onclick={closeModal}
				aria-label="關閉文件"
			>
				✕
			</button>

			<header class="doc-header">
				<div class="doc-meta-line">
					<span class="doc-label">// PROGRESS REPORT</span>
					<span class="doc-ref">REF: {activeItem.id.toUpperCase()}</span>
				</div>
				<h2 class="doc-title">{activeItem.title}</h2>
			</header>

			<dl class="doc-grid">
				<div class="doc-cell">
					<dt>STATUS</dt>
					<dd>
						<span class="status-group">
							<span class="status-dot" aria-hidden="true"></span>
							<span class="badge doc-badge">{activeItem.status}</span>
						</span>
					</dd>
				</div>
				<div class="doc-cell">
					<dt>ITEMS</dt>
					<dd class="mono-num">{activeItem.doneCount} / {activeItem.totalCount}</dd>
				</div>
				<div class="doc-cell doc-cell-wide">
					<dt>PROGRESS</dt>
					<dd class="doc-progress-wrap">
						<span class="doc-bar-track">
							<span class="doc-bar-fill" style="width: {activeItem.progress}%;"></span>
						</span>
						<span class="doc-percent">{activeItem.progress}%</span>
					</dd>
				</div>
				{#if activeItem.description}
					<div class="doc-cell doc-cell-full">
						<dt>SUMMARY</dt>
						<dd class="doc-desc">{activeItem.description}</dd>
					</div>
				{/if}
			</dl>

			<section class="doc-body" aria-label="Checklist">
				<div class="doc-section-head">
					<span class="doc-section-title">CHECKLIST</span>
					<span class="doc-section-count">{activeItem.doneCount} / {activeItem.totalCount}</span>
				</div>

				{#if activeItem.tasks.length > 0}
					<ol class="doc-task-list">
						{#each activeItem.tasks as task, tIndex (`${activeItem.id}-${tIndex}`)}
							<li class="doc-task-group">
								<div class="doc-task-row" class:done={task.done}>
									<span class="doc-task-num">{String(tIndex + 1).padStart(2, '0')}</span>
									<span class="check-icon" class:checked={task.done} aria-hidden="true">
										{#if task.done}
											<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
												<polyline points="2.2 6.2 4.8 8.8 9.8 3.4" />
											</svg>
										{/if}
									</span>
									<span class="task-title">{task.title}</span>
									{#if task.subtasks.length > 0}
										<span class="task-fraction">{task.doneCount}/{task.totalCount}</span>
									{:else}
										<span class="task-state">{task.done ? 'DONE' : 'PENDING'}</span>
									{/if}
								</div>

								{#if task.subtasks.length > 0}
									<ul class="doc-subtask-list">
										{#each task.subtasks as sub, sIndex (`${activeItem.id}-${tIndex}-${sIndex}`)}
											<li class="doc-subtask-row" class:done={sub.done}>
												<span class="check-icon small" class:checked={sub.done} aria-hidden="true">
													{#if sub.done}
														<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
															<polyline points="2.2 6.2 4.8 8.8 9.8 3.4" />
														</svg>
													{/if}
												</span>
												<span class="task-title">{sub.title}</span>
												<span class="task-state">{sub.done ? 'DONE' : 'PENDING'}</span>
											</li>
										{/each}
									</ul>
								{/if}
							</li>
						{/each}
					</ol>
				{:else}
					<p class="empty-tasks">No checklist items yet.</p>
				{/if}
			</section>
		</article>
	</div>
{/if}

<style>
	.progress-section {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.progress-row-btn {
		width: 100%;
		display: grid;
		grid-template-columns: 128px minmax(140px, 1.1fr) minmax(140px, 1.5fr);
		align-items: center;
		gap: 12px;
		padding: 12px 18px;
		border: 1px solid var(--borderColor);
		border-radius: 0;
		background-color: var(--surfaceColor);
		box-shadow: var(--shadowSm);
		font-family: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			border-color 0.25s ease,
			box-shadow 0.25s var(--easeOut);
	}

	.progress-row-btn:hover {
		background-color: #f8fafc;
		border-color: #cbd5e1;
		box-shadow: var(--shadowMd);
	}

	.title {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--textPrimary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
	}

	.progress-meter {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}

	.progress-bar-container {
		flex: 1;
		height: 6px;
		background-color: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}

	.progress-bar {
		display: block;
		height: 100%;
		background-color: var(--accent);
		border-radius: 999px;
	}

	.progress-value {
		width: 3.1em;
		text-align: right;
		font-size: 0.84rem;
		font-weight: 600;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.status-group {
		display: inline-flex;
		align-items: center;
		gap: 14px;
		padding-left: 4px;
		flex-shrink: 0;
	}

	.badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 0.78rem;
		padding: 3px 10px;
		border-radius: 999px;
		font-weight: 600;
		letter-spacing: 0.02em;
		background-color: var(--accentSoft);
		color: var(--accent);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.progress-row-btn .badge {
		min-width: 86px;
	}

	.status-dot {
		position: relative;
		width: 6px;
		height: 6px;
		border-radius: 999px;
		background-color: var(--accent);
		flex-shrink: 0;
	}

	.status-dot::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 999px;
		background-color: var(--accent);
		animation: status-pulse 1.8s ease-out infinite;
		pointer-events: none;
	}

	@keyframes status-pulse {
		0% {
			transform: scale(1);
			opacity: 0.7;
		}
		75%,
		100% {
			transform: scale(2.8);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.status-dot::after {
			animation: none;
			opacity: 0;
		}
	}

	/* Official Document Modal */
	.doc-backdrop {
		position: fixed;
		inset: 0;
		z-index: 1500;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background-color: rgba(15, 23, 42, 0.45);
		-webkit-backdrop-filter: blur(4px);
		backdrop-filter: blur(4px);
	}

	.doc-sheet {
		position: relative;
		width: min(680px, 100%);
		max-height: min(86vh, 780px);
		overflow-y: auto;
		background-color: #ffffff;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
		padding: 28px 32px 32px;
		color: var(--textPrimary);
	}

	.doc-close-btn {
		position: absolute;
		top: 18px;
		right: 18px;
		width: 34px;
		height: 34px;
		border: 1px solid var(--borderColor);
		border-radius: 6px;
		background-color: #f8fafc;
		color: var(--textSecondary);
		font-size: 0.95rem;
		line-height: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.doc-close-btn:hover {
		background-color: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}

	.doc-header {
		padding-right: 44px;
		padding-bottom: 16px;
		border-bottom: 2px solid var(--textPrimary);
	}

	.doc-meta-line {
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
		margin-bottom: 6px;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.74rem;
		letter-spacing: 0.08em;
		color: var(--silver);
	}

	.doc-label {
		color: var(--accent);
		font-weight: 700;
	}

	.doc-title {
		margin: 0;
		font-size: 1.55rem;
		font-weight: 800;
		letter-spacing: 0.01em;
		color: var(--textPrimary);
	}

	.doc-grid {
		margin: 18px 0 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border: 1px solid #cbd5e1;
		background-color: #cbd5e1;
		gap: 1px;
	}

	.doc-cell {
		background-color: #f8fafc;
		padding: 11px 14px;
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}

	.doc-cell-wide,
	.doc-cell-full {
		grid-column: 1 / -1;
	}

	.doc-cell dt {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: var(--silver);
	}

	.doc-cell dd {
		margin: 0;
		font-size: 0.92rem;
		color: var(--textPrimary);
	}

	.doc-badge {
		padding: 3px 10px;
		font-size: 0.76rem;
	}

	.mono-num {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.doc-progress-wrap {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.doc-bar-track {
		flex: 1;
		height: 8px;
		background-color: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}

	.doc-bar-fill {
		display: block;
		height: 100%;
		background-color: var(--accent);
		border-radius: 999px;
	}

	.doc-percent {
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.doc-desc {
		color: var(--textSecondary);
		line-height: 1.55;
	}

	.doc-body {
		margin-top: 22px;
	}

	.doc-section-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding-bottom: 8px;
		border-bottom: 1px solid #cbd5e1;
		margin-bottom: 12px;
	}

	.doc-section-title {
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: var(--textPrimary);
	}

	.doc-section-count {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
	}

	.doc-task-list,
	.doc-subtask-list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.doc-task-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.doc-task-group {
		border: 1px solid var(--borderColor);
		border-radius: 6px;
		overflow: hidden;
		background-color: #ffffff;
	}

	.doc-task-row {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 14px;
		background-color: #f8fafc;
		font-size: 0.92rem;
		font-weight: 700;
		color: var(--textPrimary);
	}

	.doc-task-num {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.76rem;
		font-weight: 700;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
	}

	.doc-subtask-list {
		border-top: 1px solid var(--borderColor);
	}

	.doc-subtask-row {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 9px 14px 9px 36px;
		font-size: 0.88rem;
		color: var(--textSecondary);
		border-bottom: 1px solid #f1f5f9;
	}

	.doc-subtask-row:last-child {
		border-bottom: none;
	}

	.doc-task-row.done .task-title,
	.doc-subtask-row.done .task-title {
		color: var(--silver);
		text-decoration: line-through;
		text-decoration-color: rgba(100, 116, 139, 0.45);
	}

	.task-title {
		flex: 1;
		min-width: 0;
		overflow-wrap: break-word;
	}

	.task-fraction,
	.task-state {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--silver);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.doc-subtask-row.done .task-state,
	.doc-task-row.done .task-state {
		color: var(--accent);
	}

	.check-icon {
		width: 16px;
		height: 16px;
		border-radius: 4px;
		border: 1.5px solid #cbd5e1;
		background-color: #ffffff;
		color: #ffffff;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.check-icon.small {
		width: 15px;
		height: 15px;
	}

	.check-icon.checked {
		background-color: var(--accent);
		border-color: var(--accent);
	}

	.empty-tasks {
		margin: 0;
		font-size: 0.9rem;
		color: var(--silver);
	}

	@media (max-width: 768px) {
		.progress-row-btn {
			grid-template-columns: minmax(0, 1fr) minmax(96px, 1.1fr);
			gap: 10px;
			padding: 11px 14px;
		}
		.progress-row-btn .status-group {
			display: none;
		}
		.title {
			font-size: 0.96rem;
		}
		.progress-meter {
			gap: 8px;
		}
		.progress-value {
			font-size: 0.78rem;
		}
		.doc-backdrop {
			padding: 14px;
		}
		.doc-sheet {
			padding: 20px 18px 22px;
			max-height: 90vh;
		}
		.doc-title {
			font-size: 1.3rem;
		}
		.doc-subtask-row {
			padding-left: 24px;
		}
	}
</style>
