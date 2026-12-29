<script>
	import Banner from '#lib/components/Banner.svelte';
	import Profile from '#lib/components/Profile.svelte';
	import Progress from '#lib/components/Progress.svelte';
	import Gallery from '#lib/components/Gallery.svelte';
	import PostsList from '#lib/components/PostsList.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { reveal } from '#lib/actions/reveal.ts';
</script>

<svelte:head>
	<title>鬆餅官方網站 | HOME</title>
</svelte:head>

<div class="home-page">
	<div class="hero-block" use:reveal={{ threshold: 0.15 }}>
		<Banner />
	</div>

	<section class="content">
		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h2>PROFILE</h2>
				<p class="annotation"><span class="section-num">01</span> // 個人檔案</p>
			</div>
			<Profile />
		</div>

		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h2>GALLERY</h2>
				<p class="annotation"><span class="section-num">02</span> // 作品集</p>
			</div>
			<Gallery preview={true} />
		</div>

		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h2>POSTS</h2>
				<p class="annotation"><span class="section-num">03</span> // 各類文章</p>
			</div>
			<PostsList preview={true} />
		</div>

		<div class="page-block" use:reveal={{ threshold: 0.15 }}>
			<div class="section-heading">
				<h2>IN PROGRESS</h2>
				<p class="annotation"><span class="section-num">04</span> // 專案開發</p>
			</div>
			<Progress />
		</div>
	</section>

	<Footer />
</div>

<style>
	.hero-block {
		margin-bottom: 48px;
	}
	.page-block {
		margin-bottom: 52px;
		scroll-margin-top: 110px;
	}
	.page-block:last-child {
		margin-bottom: 16px;
	}
	.section-heading {
		margin-top: 0;
		margin-bottom: 18px;
	}
	h2 {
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
	.section-num {
		color: var(--accent);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 1100px) {
		.hero-block {
			margin-bottom: 32px;
		}
		.page-block {
			margin-bottom: 36px;
		}
		.page-block:last-child {
			margin-bottom: 12px;
		}
		.section-heading {
			margin-bottom: 14px;
		}
		.annotation {
			font-size: 0.95rem;
		}
	}

	@media (max-width: 640px) {
		.content {
			padding: 0 16px;
		}
	}
</style>
