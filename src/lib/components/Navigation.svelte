<!--
    this component provide the navigation.
    -> flex box
    -> "between space" arrangement
    -> width limit in special range(var,var)
-->

<script lang="ts">
    import logo from "#lib/assets/logo.webp";
    import { resolve } from '$app/paths';
</script>

<nav class="navigation">
    <a href={resolve('/')} class="logoHref">
        <img src={logo} alt="Logo" />
    </a>
</nav>

<style>
    .navigation {
        padding: 0 clamp(18px, 6svw, 100px);
        border-top: 1px solid var(--borderSubtle);
        border-bottom: 1px solid var(--borderSubtle);
        width: min(var(--initContentWidth), var(--maxContentWidth));
        height: 60px;

        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        background: rgba(255, 255, 255, 0.78);
        -webkit-backdrop-filter: blur(16px);
        backdrop-filter: blur(16px);
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
        overflow-wrap: break-word;
    }
    .logoHref {
        height: 100%;
        display: flex;
        align-items: center;
        flex-shrink: 0;
        text-decoration: none;
        transition: opacity 0.25s ease;
    }
    .logoHref:hover {
        opacity: 0.82;
    }
    .logoHref img {
        height: 36px;
        width: auto;
        display: block;
    }

    @media (max-width: 1024px) {
        .navigation {
            height: 56px;
        }
        .logoHref img {
            height: 32px;
        }
    }

    @media (max-width: 640px) {
        .navigation {
            padding: 0 18px;
            height: 52px;
        }
        .logoHref img {
            height: 28px;
        }
    }
</style>
