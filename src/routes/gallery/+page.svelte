<script>
	import { resolve } from '$app/paths';
	import Gallery from '#lib/components/Gallery.svelte';
</script>

<svelte:head>
	<title>鬆餅官方網站 | GALLERY</title>
</svelte:head>

<section class="content">
	<div class="top-bar">
		<a href={resolve('/')} class="back-btn">← Home</a>
	</div>
	<div class="section-heading">
		<h1>GALLERY</h1>
		<p class="annotation">// 全部作品</p>
	</div>
	<Gallery preview={false} />
</section>

<style>
	.content {
		padding: 0 min(7svw, 100px) 60px;
		margin: auto;
		width: min(var(--initContentWidth), var(--maxContentWidth));
	}
	.top-bar {
		margin-top: 32px;
	}
	.back-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 14px;
		border-radius: 999px;
		border: 1px solid var(--borderColor);
		background: var(--surfaceColor);
		color: var(--textSecondary);
		font-size: 0.88rem;
		font-weight: 500;
		text-decoration: none;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease;
	}
	.back-btn:hover {
		background: var(--accentSoft);
		border-color: rgba(37, 99, 235, 0.35);
		color: var(--accent);
	}
	.section-heading {
		margin-top: 20px;
		margin-bottom: 28px;
	}
	h1 {
		margin: 0;
		color: var(--textPrimary);
		font-size: clamp(2.2rem, 4.5vw, 3.4rem);
		font-weight: 800;
		letter-spacing: -0.025em;
		line-height: 1.1;
	}
	.annotation {
		margin: 6px 0 0 0;
		color: var(--silver);
		font-size: 1.05rem;
		font-weight: 500;
		letter-spacing: 0.04em;
	}
	@media (max-width: 1100px) {
		.top-bar {
			margin-top: 24px;
		}
		.section-heading {
			margin-top: 16px;
			margin-bottom: 20px;
		}
		.annotation {
			font-size: 0.95rem;
		}
	}
	@media (max-width: 640px) {
		.content {
			padding: 0 16px 48px;
		}
	}
</style>
