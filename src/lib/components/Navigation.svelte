<!--
    this component provide the navigation.
    -> flex box
    -> "between space" arrangement
    -> current page detect
    -> width limit in special range(var,var)
-->

<script lang="ts">
    import logo from "#lib/assets/logo1.webp";
    import { resolve } from '$app/paths';
    import { page } from '$app/state';

    const navItems = [
        { name: 'POSTS', href: '/posts' }
    ];
</script>

<nav class="navigation">
    <a href={resolve('/')} class="logoHref">
        <img src={logo} alt="Logo">
    </a>
    <ul>
        {#each navItems as item}
            <li>
                <a href={resolve(item.href as any)} class={page.url.pathname.includes(item.href) ? 'active' : ''}>
                    {item.name}
                </a>
            </li>
        {/each}
    </ul>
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
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
        overflow-wrap: break-word;
    }
    .logoHref {
        height: 100%;
        display: flex;
        align-items: center;
        flex-shrink: 0;
        text-decoration: none;
        transition: opacity 0.25s ease, transform 0.25s var(--easeOut);
    }
    .logoHref:hover {
        opacity: 0.82;
    }
    .logoHref img {
        height: 36px;
        width: auto;
        display: block;
    }

    .navigation ul {
        margin: 0;
        padding: 0;
        color: var(--textPrimary);

        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 1.75rem;

        list-style: none;
        font-size: 0.98rem;
        font-weight: 600;
        letter-spacing: 0.06em;
    }
    .navigation li {
        cursor: pointer;
    }
    .navigation ul a {
        position: relative;
        display: inline-flex;
        align-items: center;
        text-decoration: none;
        color: var(--textSecondary);
        padding: 8px 2px;
        white-space: nowrap;
        transition: color 0.25s ease;
    }
    .navigation ul a::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 2px;
        width: 100%;
        height: 2px;
        border-radius: 999px;
        background-color: var(--accent);
        transform: scaleX(0);
        transform-origin: center;
        transition: transform 0.3s var(--easeOut);
    }
    .navigation ul a:hover,
    .navigation ul a.active {
        color: var(--accent);
    }
    .navigation ul a:hover::after,
    .navigation ul a.active::after {
        transform: scaleX(1);
    }

    @media (max-width: 1024px) {
        .navigation {
            height: 56px;
        }
        .logoHref img {
            height: 32px;
        }
        .navigation ul {
            gap: 1.25rem;
            font-size: 0.94rem;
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
        .navigation ul {
            gap: 1rem;
            font-size: 0.88rem;
        }
        .navigation ul a {
            padding: 6px 2px;
        }
    }
</style>