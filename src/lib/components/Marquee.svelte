<!--
    this component provide the marquee.
    -> flex box
    -> fetch data from "lib/dataset/marquee.json"
    -> width limit in special range(var,var)
-->

<script>
	import items from '#lib/dataset/marquee.json';
</script>

<div class="marquee">
    <div class="marquee-track">
        <div class="content">
            {#each items as item (item)}
                <span>{item}</span>
            {/each}
        </div>
        <div class="content" aria-hidden="true">
            {#each items as item (item)}
                <span>{item}</span>
            {/each}
        </div>
    </div>
</div>

<style>
    .marquee {
        width: min(var(--initContentWidth), var(--maxContentWidth));
        height: 32px;
        display: flex;
        align-items: center;
        border-width: 0;
        background: rgba(255, 255, 255, 0.82);
        -webkit-backdrop-filter: blur(14px);
        backdrop-filter: blur(14px);
        white-space: nowrap;
        overflow: hidden;
    }
    .marquee-track {
        display: flex;
        width: max-content;
        animation: seamless-marquee 32s linear infinite;
    }
    .marquee:hover .marquee-track {
        animation-play-state: paused;
    }
    .content {
        height: 100%;
        display: flex;
        align-items: center;
        gap: 2.5rem;
        padding-right: 2.5rem;
        font-size: 0.78rem;
        font-weight: 500;
        letter-spacing: 0.12em;
    }
    .marquee .content span {
        color: var(--silver);
        transition: color 0.2s ease;
    }
    .marquee:hover .content span {
        color: var(--textSecondary);
    }
    @keyframes seamless-marquee {
        0% {
            transform: translateX(0);
        }
        100% {
            transform: translateX(-50%);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .marquee-track {
            animation: none;
        }
    }
</style>