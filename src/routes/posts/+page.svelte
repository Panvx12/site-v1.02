<script>
    import PostsList from "#lib/components/PostsList.svelte";
</script>

<svelte:head>
    <title>鬆餅官方網站 | POSTS</title>
</svelte:head>

<section class="content">
    <div class="section-heading">
        <h1>POSTS</h1>
        <p class="annotation">// 各類文章</p>
    </div>
    <PostsList />
</section>

<style>
    .section-heading {
        margin-top: 48px;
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
    .content {
        padding: 0 min(7svw, 100px) 60px;
        margin: auto;
        width: min(var(--initContentWidth), var(--maxContentWidth));
    }
    .annotation {
        margin: 6px 0 0 0;
        color: var(--silver);
        font-size: 1.05rem;
        font-weight: 500;
        letter-spacing: 0.04em;
    }
    @media (max-width: 1100px) {
        .section-heading {
            margin-top: 32px;
            margin-bottom: 20px;
        }
        .annotation {
            font-size: 0.95rem;
        }
    }
</style>
