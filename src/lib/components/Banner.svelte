<script>
    import identityCard from "#lib/dataset/identityCard.json";
    import skills from "#lib/dataset/skills.json";
    import bannerDesktop from "#lib/assets/banner-desktop.webp";
    import bannerMobile from "#lib/assets/banner-mobile.webp";
</script>

<section class="banner">
    <picture class="banner-bg" aria-hidden="true">
        <source media="(max-width: 768px)" srcset={bannerMobile} />
        <img
            src={bannerDesktop}
            alt=""
            class="banner-img"
            fetchpriority="high"
            decoding="async"
        />
    </picture>
    <div class="content">
        <div class="idc corner-card">
            <p class="annotation">// IDENTITY CARD</p>
            <h1>鬆餅</h1>
            <h2>WAFFLE / PANCAKE</h2>
            <div class="idc-divider"></div>
            <dl class="idc-info">
                {#each identityCard as item (item.label)}
                    <div class="idc-row"><dt>{item.label}</dt><dd>{item.value}</dd></div>
                {/each}
            </dl>
        </div>
        <div>
            <div class="brief corner-card">
                <p class="annotation">// BRIEF</p>
                <p class="brief-text">A university student from Taiwan, focused on programming and curious about new technologies.</p>
            </div>
            <div class="skills corner-card">
                <p class="annotation">// SKILLS</p>
                {#each skills as skill (skill)}
                    <span class="skill-box">{skill}</span>
                {/each}
            </div>
        </div>
    </div>
</section>

<style>
    .banner {
        margin: auto;
        position: relative;
        width: min(100%, var(--maxContentWidth));
        aspect-ratio: 1493 / 640;
        max-height: 600px;
        overflow: hidden;
    }

    .banner-bg {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }

    .banner-img {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: cover;
        object-position: left top;
    }

    .content {
        width: min(560px, 50%);
        position: absolute;
        top: 50%;
        left: 46%;
        transform: translateY(-50%);
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        gap: 18px;
    }

    .annotation {
        margin: 2px 0 8px 0;
        color: var(--silver);
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.08em;
    }

    .idc,
    .brief,
    .skills {
        position: relative;
        padding: 18px 20px;
        border-radius: var(--radiusMd);
        background: rgba(255, 255, 255, 0.76);
        -webkit-backdrop-filter: blur(14px);
        backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.75);
        box-shadow: var(--shadowMd);
        transition:
            box-shadow 0.3s var(--easeOut),
            background-color 0.3s ease;
    }
    .idc:hover,
    .brief:hover,
    .skills:hover {
        background: rgba(255, 255, 255, 0.86);
        box-shadow: var(--shadowHover);
    }

    .idc {
        width: 100%;
        height: 100%;
    }
    .idc-divider {
        margin: 16px 0 14px 0;
        width: 100%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(100, 116, 139, 0.3), transparent);
    }
    .idc-info {
        width: 100%;
        margin: 0;
    }
    .idc h1 {
        display: block;
        width: fit-content;
        margin: 4px auto 2px;
        font-size: 36px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--textPrimary);
    }
    .idc h2 {
        display: block;
        width: fit-content;
        margin: 0 auto;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.14em;
        color: var(--accent);
    }
    .idc-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
    }
    .idc-row:last-child {
        margin-bottom: 0;
    }
    .idc dt {
        display: flex;
        flex: 1;
        align-items: center;
        margin: 0;
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        color: var(--silver);
        white-space: nowrap;
    }
    .idc dd {
        max-width: 65%;
        margin: 0;
        font-size: 0.85rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--textPrimary);
        white-space: nowrap;
    }
    .idc dt::after {
        content: "";
        flex: 1;
        margin: 0 10px;
        border-bottom: 1px dashed rgba(100, 116, 139, 0.28);
    }
    .brief {
        margin-bottom: 18px;
        color: var(--textSecondary);
        line-height: 1.65;
    }
    .brief-text {
        font-size: 14px;
        margin: 0;
    }
    .skill-box {
        display: inline-block;
        margin: 4px 4px 4px 0;
        padding: 5px 11px;
        border-radius: 999px;
        background: var(--textPrimary);
        border: 1px solid var(--textPrimary);
        color: #ffffff;
        font-size: 13px;
        font-weight: 500;
        transition:
            background-color 0.25s var(--easeOut),
            color 0.25s var(--easeOut),
            border-color 0.25s var(--easeOut);
    }
    .skill-box:hover {
        background: var(--accentSoft);
        border-color: var(--accent);
        color: var(--accent);
    }

    @media (max-width: 1099px) {
        .content {
            display: none;
        }
    }

    @media (max-width: 768px) {
        .banner {
            aspect-ratio: auto;
            height: calc(100svh - 88px);
            min-height: 440px;
            max-height: none;
        }
        .banner-img {
            object-position: center top;
        }
    }

    @media (max-width: 640px) {
        .banner {
            height: calc(100svh - 84px);
        }
    }
</style>
