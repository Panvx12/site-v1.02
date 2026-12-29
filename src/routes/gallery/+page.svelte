<script>
	import { resolve } from '$app/paths';
	import Gallery from '#lib/components/Gallery.svelte';
</script>

<svelte:head>
	<title>鬆餅官方網站 | GALLERY</title>
</svelte:head>

<section class="subpage-content">
	<div class="subpage-top-bar">
		<a href={resolve('/')} class="subpage-back-btn">← Home</a>
	</div>
	<div class="subpage-heading">
		<h1>GALLERY</h1>
		<p class="subpage-annotation">// 全部作品</p>
	</div>
	<Gallery preview={false} />
</section>
