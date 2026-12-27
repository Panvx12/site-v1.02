<script>
    import identityCard from "#lib/dataset/identityCard.json";
    import skills from "#lib/dataset/skills.json";
</script>

<section class="banner">
    <div class="content">
        <div class="idc">
            <div class="left-up-decoration"></div>
            <div class="right-up-decoration"></div>
            <div class="left-down-decoration"></div>
            <div class="right-down-decoration"></div>

            <p class="annotation">// IDENTITY CARD</p>
            <h1>鬆餅</h1>
            <h2>WAFFLE / PANCAKE</h2>
            <div class="idc-divider"> </div>
            <div class="idc-info">
                {#each identityCard as item}
                    <div class="idc-row"><dt>{item.label}</dt><dd>{item.value}</dd></div>
                {/each}
            </div>
        </div >
        <div>
            <div class="brief">
                <div class="left-up-decoration"></div>
                <div class="right-up-decoration"></div>
                <div class="left-down-decoration"></div>
                <div class="right-down-decoration"></div>

                <p class="annotation">// BRIEF</p>
                <p style="font-size: 14px; margin: 0;">A university student from Taiwan, focused on programming and curious about new technologies.</p>
            </div>
            <div class="skills">
                <div class="left-up-decoration"></div>
                <div class="right-up-decoration"></div>
                <div class="left-down-decoration"></div>
                <div class="right-down-decoration"></div>

                <p class="annotation">// SKILLS</p>
                {#each skills as skill}
                    <span class="skill-box">{skill}</span>
                {/each}
            </div>
        </div>
    </div>
</section>

<style>
    .left-up-decoration,
    .right-up-decoration,
    .left-down-decoration,
    .right-down-decoration {
        position: absolute;
        width: 12px;
        height: 12px;
        pointer-events: none;
        opacity: 0.7;
        transition: opacity 0.3s ease, transform 0.3s var(--easeOut);
    }
    .left-up-decoration {
        top: 6px;
        left: 6px;
        border-left: 2px solid var(--accentMuted);
        border-top: 2px solid var(--accentMuted);
        border-top-left-radius: 6px;
    }
    .right-up-decoration {
        top: 6px;
        right: 6px;
        border-right: 2px solid var(--accentMuted);
        border-top: 2px solid var(--accentMuted);
        border-top-right-radius: 6px;
    }
    .left-down-decoration {
        bottom: 6px;
        left: 6px;
        border-left: 2px solid var(--accentMuted);
        border-bottom: 2px solid var(--accentMuted);
        border-bottom-left-radius: 6px;
    }
    .right-down-decoration {
        bottom: 6px;
        right: 6px;
        border-right: 2px solid var(--accentMuted);
        border-bottom: 2px solid var(--accentMuted);
        border-bottom-right-radius: 6px;
    }

    .banner {
        margin: auto;
        position: relative;
        width: min(100%, var(--maxContentWidth));
        height: 560px;

        background-image: url(../../../src/lib/assets/cover2.webp);
        background-size: cover;
        background-position: left top;
        background-repeat: no-repeat;
        overflow: hidden;
    }

    .content {
        width: min(560px, 50%);
        position: absolute;
        top: 14%;
        left: 46%;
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
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.75);
        box-shadow: var(--shadowMd);
        transition:
            transform 0.3s var(--easeOut),
            box-shadow 0.3s var(--easeOut),
            background-color 0.3s ease;
    }
    .idc:hover,
    .brief:hover,
    .skills:hover {
        background: rgba(255, 255, 255, 0.86);
        box-shadow: var(--shadowHover);
    }
    .idc:hover .left-up-decoration,
    .idc:hover .right-up-decoration,
    .idc:hover .left-down-decoration,
    .idc:hover .right-down-decoration,
    .brief:hover .left-up-decoration,
    .brief:hover .right-up-decoration,
    .brief:hover .left-down-decoration,
    .brief:hover .right-down-decoration,
    .skills:hover .left-up-decoration,
    .skills:hover .right-up-decoration,
    .skills:hover .left-down-decoration,
    .skills:hover .right-down-decoration {
        opacity: 1;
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
        align-items: baseline;
        margin-bottom: 8px;
        font-size: 0.9rem;
    }
    .idc dt {
        display: flex;
        flex: 1;
        align-items: center;
        margin: 0;
        color: var(--silver);
    }
    .idc dd {
        max-width: 60%;
        margin: 0;
        font-weight: 500;
        color: var(--textPrimary);
    }
    .idc dt::after {
        content: "";
        flex: 1;
        margin: 0 10px;
        border-bottom: 1.5px dashed rgba(100, 116, 139, 0.32);
    }
    .brief {
        margin-bottom: 18px;
        color: var(--textSecondary);
        line-height: 1.65;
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
            border-color 0.25s var(--easeOut),
            transform 0.2s var(--easeOut);
    }
    .skill-box:hover {
        cursor: pointer;
        background: var(--accentSoft);
        border-color: var(--accent);
        color: var(--accent);
    }

    @media (max-width: 1100px) {
        .banner {
            height: 860px;
            background-image: url(../../../src/lib/assets/cover3.webp);
            background-position: center top;
        }
        .content {
            grid-template-columns: 1fr;
            width: 86%;
            max-width: 420px;
            top: 22%;
            left: 50%;
            transform: translateX(-50%);
        }
        .idc,
        .brief,
        .skills {
            font-size: 0.82rem;
            padding: 16px;
        }
        .skill-box {
            font-size: 0.76rem;
        }
    }
</style>