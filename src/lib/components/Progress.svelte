<script>
	import items from '#lib/dataset/in-progress.json';
</script>

<section class="progress-section">
	{#each items as item}
		<div class="progress-card">
			<div class="card-header">
				<h1 class="title">{item.title}</h1>
				<span class="badge">{item.status} {item.progress}</span>
			</div>

			<p class="description">{item.description}</p>

			<div class="tech-tags">
				{#each item.techStack as tech}
					<span class="tag">{tech}</span>
				{/each}
			</div>

			<div class="progress-bar-container">
				<div class="progress-bar" style="width: {item.progress};"></div>
			</div>
		</div>
	{/each}
</section>

<style>
	.progress-section {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 18px;
	}

	.progress-card {
		width: 100%;
		box-sizing: border-box;
		border: 1px solid var(--borderColor);
		border-radius: var(--radiusLg);
		padding: 24px;
		background-color: var(--surfaceColor);
		box-shadow: var(--shadowSm);
		display: flex;
		flex-direction: column;
		gap: 14px;
		overflow: hidden;
		transition:
			transform 0.3s var(--easeOut),
			box-shadow 0.3s var(--easeOut),
			border-color 0.3s ease;
	}

	.progress-card:hover {
		border-color: #cbd5e1;
		box-shadow: var(--shadowHover);
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		width: 100%;
		box-sizing: border-box;
	}

	.title {
		margin: 0;
		font-size: 1.3rem;
		font-weight: 700;
		color: var(--textPrimary);
		flex: 1;
		min-width: 0;
		overflow-wrap: break-word;
	}

	.badge {
		font-size: 0.78rem;
		padding: 5px 12px;
		border-radius: 999px;
		font-weight: 600;
		letter-spacing: 0.02em;
		background-color: var(--accentSoft);
		color: var(--accent);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.description {
		margin: 0;
		color: var(--silver);
		font-size: 0.94rem;
		line-height: 1.6;
		width: 100%;
		box-sizing: border-box;
		overflow-wrap: break-word;
	}

	.tech-tags {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.tag {
		background-color: #f1f5f9;
		color: var(--textSecondary);
		font-size: 0.78rem;
		font-weight: 500;
		padding: 4px 10px;
		border-radius: 999px;
		border: 1px solid var(--borderColor);
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.tag:hover {
		cursor: pointer;
		background-color: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.3);
		color: var(--accent);
	}

	.progress-bar-container {
		width: 100%;
		height: 8px;
		background-color: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
		margin-top: auto;
	}

	.progress-bar {
		height: 100%;
		background: linear-gradient(90deg, #60a5fa, #2563eb, #0ea5e9);
		border-radius: 999px;
		transition: width 0.6s var(--easeOut);
	}

	@media (max-width: 1100px) {
		.progress-section {
			display: flex;
			flex-direction: column;
		}
		.progress-card {
			padding: 20px;
		}
	}
</style>
