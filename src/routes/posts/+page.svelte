<script>
	import { resolve } from '$app/paths';
	import PostsList from '#lib/components/PostsList.svelte';
</script>

<svelte:head>
	<title>鬆餅官方網站 | POSTS</title>
</svelte:head>

<section class="subpage-content">
	<div class="subpage-top-bar">
		<a href={resolve('/')} class="subpage-back-btn">← Home</a>
	</div>
	<div class="subpage-heading">
		<h1>POSTS</h1>
		<p class="subpage-annotation">// 各類文章</p>
	</div>
	<PostsList />
</section>
