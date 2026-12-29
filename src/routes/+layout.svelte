<script>
	import '../app.css';
	import Loading from '#lib/components/Loading.svelte';
	import Navigation from '#lib/components/Navigation.svelte';
	import Marquee from '#lib/components/Marquee.svelte';
	import icon from '#lib/assets/favicon.webp';
	
	import { afterNavigate } from '$app/navigation';

	let { children } = $props();

	// Refreshing or navigating always jumps straight to the top without smooth scrolling.
	afterNavigate(() => {
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		document.documentElement.scrollTop = 0;
		document.body.scrollTop = 0;
	});
</script>

<svelte:head>
	<link rel="icon" href={icon} />
</svelte:head>

<main>
	<Loading />
	<!--this section combine marquee and nav,and marquee is on nav-->
	<section class="marqueeCombineNav">
		<Marquee />
		<Navigation />
	</section>

	{@render children()}
</main>

<style>
	main {
		width: 100%;
		max-width: 100%;
		overflow-x: clip;
	}
	.marqueeCombineNav {
		position: sticky;
		margin: auto;
		width: min(var(--initContentWidth), var(--maxContentWidth));
		top: 0;
		z-index: var(--zLargestIndex);
	}
</style>