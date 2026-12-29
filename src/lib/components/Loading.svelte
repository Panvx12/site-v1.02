<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Logo from '#lib/assets/logo.webp';
	import bannerDesktop from '#lib/assets/banner-desktop.webp';
	import bannerMobile from '#lib/assets/banner-mobile.webp';
	import avatar from '#lib/assets/avatar.webp';

	const homePath = resolve('/').replace(/\/$/, '') || '/';
	const initialPath = page.url.pathname.replace(/\/$/, '') || '/';
	const isHome = initialPath === homePath;

	let progress = $state(isHome ? 0 : 100);
	let hiding = $state(!isHome);
	let hidden = $state(!isHome);

	function preloadImage(src: string): Promise<void> {
		return new Promise((resolveImg) => {
			const img = new Image();
			img.onload = () => resolveImg();
			img.onerror = () => resolveImg();
			img.src = src;
		});
	}

	onMount(() => {
		if (!isHome) return;

		let cancelled = false;
		const isMobile = window.matchMedia('(max-width: 768px)').matches;
		const loaders: Array<() => Promise<unknown>> = [
			() => preloadImage(isMobile ? bannerMobile : bannerDesktop),
			() => preloadImage(avatar)
		];

		const total = loaders.length;
		if (total === 0) {
			progress = 100;
			hiding = true;
			setTimeout(() => {
				if (!cancelled) hidden = true;
			}, 450);
			return;
		}

		let completed = 0;
		const startTime = Date.now();
		const minDisplayMs = 450;
		let finished = false;

		const finish = () => {
			if (finished || cancelled) return;
			finished = true;
			progress = 100;

			const elapsed = Date.now() - startTime;
			const waitMore = Math.max(0, minDisplayMs - elapsed);

			window.setTimeout(() => {
				if (cancelled) return;
				hiding = true;
				window.setTimeout(() => {
					if (!cancelled) hidden = true;
				}, 450);
			}, waitMore);
		};

		// 避免弱網或單一資源異常導致載入畫面卡住
		const safetyTimer = window.setTimeout(finish, 4000);

		Promise.allSettled(
			loaders.map((load) =>
				Promise.resolve()
					.then(() => load())
					.catch(() => undefined)
					.finally(() => {
						if (cancelled) return;
						completed += 1;
						progress = Math.round((completed / total) * 100);
					})
			)
		).then(() => {
			window.clearTimeout(safetyTimer);
			finish();
		});

		return () => {
			cancelled = true;
			window.clearTimeout(safetyTimer);
		};
	});
</script>

{#if !hidden}
	<section class="loading" class:hiding aria-busy={!hiding}>
		<div class="content">
			<img class="logo" src={Logo} alt="logo" />
			<div class="progress-bar-container">
				<div class="progress-bar" style="width: {progress}%;"></div>
			</div>
			<p class="status-text">Loading resources… {progress}%</p>
		</div>
	</section>
{/if}

<style>
	.loading {
		display: flex;
		position: fixed;
		z-index: 9999;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		width: 100%;
		height: 100%;
		align-items: center;
		justify-content: center;
		background: rgba(248, 250, 252, 0.96);
		-webkit-backdrop-filter: blur(10px);
		backdrop-filter: blur(10px);
		opacity: 1;
		transition: opacity 0.4s ease, visibility 0.4s ease;
	}
	.loading.hiding {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.content {
		max-width: 190px;
		width: 60%;
		text-align: center;
	}
	.logo {
		display: block;
		margin: auto;
		width: 100%;
	}
	.progress-bar-container {
		margin: 18px auto 0;
		width: 100%;
		height: 5px;
		background-color: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}
	.progress-bar {
		height: 100%;
		background: linear-gradient(90deg, #60a5fa, #2563eb);
		border-radius: 999px;
		transition: width 0.18s ease-out;
	}
	.status-text {
		margin: 10px 0 0;
		font-size: 0.78rem;
		color: var(--silver);
		letter-spacing: 0.04em;
		font-variant-numeric: tabular-nums;
	}
</style>
