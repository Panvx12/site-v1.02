<script>
	import Banner from '#lib/components/Banner.svelte';
	import Profile from '#lib/components/Profile.svelte';
	import Progress from '#lib/components/Progress.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { reveal } from '#lib/actions/reveal';
</script>

<svelte:head>
	<title>鬆餅官方網站 | HOME</title>
</svelte:head>

<main>
	<div class="hero-block" use:reveal={{ threshold: 0.15 }}>
		<Banner />
	</div>

	<section class="content">
		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h1>PROFILE</h1>
				<p class="annotation">// 個人檔案</p>
			</div>
			<Profile />
		</div>

		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h1>IN PROGRESS</h1>
				<p class="annotation">// 專案開發</p>
			</div>
			<Progress />
		</div>
	</section>

	<Footer />
</main>

<style>
	.hero-block {
		margin-bottom: 72px;
	}
	.page-block {
		margin-bottom: 80px;
		scroll-margin-top: 110px;
	}
	.page-block:last-child {
		margin-bottom: 16px;
	}
	.section-heading {
		margin-top: 0;
		margin-bottom: 24px;
	}
	h1 {
		margin: 0;
		color: var(--textPrimary);
		font-size: clamp(2.2rem, 4.5vw, 3.4rem);
		font-weight: 800;
		letter-spacing: -0.025em;
		line-height: 1.1;
	}
	.content {
		margin: auto;
		padding: 0 min(6vw, 100px);
		width: min(100%, var(--maxContentWidth));
	}
	.annotation {
		margin: 6px 0 0 0;
		color: var(--silver);
		font-size: 1.05rem;
		font-weight: 500;
		letter-spacing: 0.04em;
	}

	@media (max-width: 1100px) {
		.hero-block {
			margin-bottom: 48px;
		}
		.page-block {
			margin-bottom: 56px;
		}
		.page-block:last-child {
			margin-bottom: 12px;
		}
		.section-heading {
			margin-bottom: 18px;
		}
		.annotation {
			font-size: 0.95rem;
		}
	}
</style>
