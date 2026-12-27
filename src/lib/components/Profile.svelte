<script>
    import Contact from "#lib/dataset/contact.json";
    import avatar from "#lib/assets/avatar.webp";
</script>

<section class="profile">
    <div class="self">
        <div class="left-up-decoration"></div>
        <div class="right-up-decoration"></div>
        <div class="left-down-decoration"></div>
        <div class="right-down-decoration"></div>

        <img class="avatar" src= {avatar} alt="avatar" />
        <h1>鬆餅</h1>
        <p class="annotation">WAFFLE / PANCAKE</p>
        <p>
            I am a university student from Taiwan, currently studying Electrical Engineering at National Formosa University.
            I have a strong interest in programming and software development.
            I enjoy learning new technologies through hands-on projects and practical experience.
        </p>
        <span class="tag-box">STUDENT</span>
        <span class="tag-box">EE</span>
        <span class="tag-box">LEARNING</span>
        <span class="tag-box">CODE</span>
    </div>
    <div class="other">
        <div class="contact">

            <div class="left-up-decoration"></div>
            <div class="right-up-decoration"></div>
            <div class="left-down-decoration"></div>
            <div class="right-down-decoration"></div>

            <h1>CONTACT</h1>
            {#each Contact as contact}
                <div class="contact-item">
                    <p>{contact.platform}</p>
                    <a href={contact.link} target="_blank">{contact.username}</a>
                </div>
            {/each}
        </div>
        <div class="code-box">
            <div class="left-up-decoration"></div>
            <div class="right-up-decoration"></div>
            <div class="left-down-decoration"></div>
            <div class="right-down-decoration"></div>

            <p>#include &lt;stdio.h&gt;</p>
            <p>typedef struct &lbrace;</p>
            <p>&nbsp&nbsp&nbsp&nbsp;char name[10];</p>
            <p>&nbsp&nbsp&nbsp&nbsp;char role[20];</p>
            <p>&rbrace; Profile;</p>
            <p>int main() &lbrace;</p>
            <p>&nbsp&nbsp&nbsp&nbsp;Profile me = &lbrace;"WAFFLE","STUDENT @ NFUEE"&rbrace;</p>
            <p>&nbsp&nbsp&nbsp&nbsp;printf("%s %s", me.name, me.role);</p>
            <p>&nbsp&nbsp&nbsp&nbsp;return 0;</p>
            <p>&rbrace;</p>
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
        opacity: 0.55;
        transition: opacity 0.3s ease;
    }
    .left-up-decoration {
        top: 8px;
        left: 8px;
        border-left: 1.5px solid var(--accentMuted);
        border-top: 1.5px solid var(--accentMuted);
        border-top-left-radius: 6px;
    }
    .right-up-decoration {
        top: 8px;
        right: 8px;
        border-right: 1.5px solid var(--accentMuted);
        border-top: 1.5px solid var(--accentMuted);
        border-top-right-radius: 6px;
    }
    .left-down-decoration {
        bottom: 8px;
        left: 8px;
        border-left: 1.5px solid var(--accentMuted);
        border-bottom: 1.5px solid var(--accentMuted);
        border-bottom-left-radius: 6px;
    }
    .right-down-decoration {
        bottom: 8px;
        right: 8px;
        border-right: 1.5px solid var(--accentMuted);
        border-bottom: 1.5px solid var(--accentMuted);
        border-bottom-right-radius: 6px;
    }

    .profile {
        margin: auto;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        width: 100%;
    }
    .annotation {
        margin: 2px 0 12px 0;
        color: var(--accent);
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.12em;
    }
    .self,
    .contact,
    .code-box {
        position: relative;
        padding: 28px;
        border-radius: var(--radiusLg);
        border: 1px solid var(--borderColor);
        background: var(--surfaceColor);
        box-shadow: var(--shadowSm);
        transition:
            transform 0.3s var(--easeOut),
            box-shadow 0.3s var(--easeOut),
            border-color 0.3s ease;
    }
    .self:hover,
    .contact:hover,
    .code-box:hover {
        border-color: #cbd5e1;
        box-shadow: var(--shadowMd);
    }
    .self:hover .left-up-decoration,
    .self:hover .right-up-decoration,
    .self:hover .left-down-decoration,
    .self:hover .right-down-decoration,
    .contact:hover .left-up-decoration,
    .contact:hover .right-up-decoration,
    .contact:hover .left-down-decoration,
    .contact:hover .right-down-decoration,
    .code-box:hover .left-up-decoration,
    .code-box:hover .right-up-decoration,
    .code-box:hover .left-down-decoration,
    .code-box:hover .right-down-decoration {
        opacity: 1;
    }
    .self {
        overflow-wrap: break-word;
    }
    .self h1 {
        margin: 16px 0 0 0;
        color: var(--textPrimary);
        font-size: 1.65rem;
        font-weight: 800;
        letter-spacing: 0.02em;
    }
    .self > p:not(.annotation) {
        color: var(--textSecondary);
        line-height: 1.75;
        font-size: 0.96rem;
        margin: 0 0 18px 0;
    }
    .tag-box {
        display: inline-block;
        margin: 4px 5px 4px 0;
        padding: 5px 12px;
        border-radius: 999px;
        background: var(--textPrimary);
        border: 1px solid var(--textPrimary);
        color: #ffffff;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        transition:
            background-color 0.25s var(--easeOut),
            color 0.25s var(--easeOut),
            border-color 0.25s var(--easeOut),
            transform 0.2s var(--easeOut);
    }
    .tag-box:hover {
        cursor: pointer;
        background: var(--accentSoft);
        border-color: var(--accent);
        color: var(--accent);
    }
    .other {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
    }
    .code-box {
        background: linear-gradient(145deg, #f1f5f9, #e8eef7);
        font-family: 'Fira Code', 'JetBrains Mono', 'Consolas', monospace;
        font-size: 0.9rem;
        line-height: 1.65;
        color: #1e293b;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }
    .code-box p {
        margin: 0;
    }
    .contact {
        overflow-wrap: break-word;
    }
    .contact h1 {
        margin: 0 0 16px 0;
        font-size: 1.35rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--textPrimary);
    }
    .contact-item {
        margin: 0;
        padding: 10px 4px;
        display: grid;
        grid-template-columns: 0.45fr 1fr;
        align-items: center;
        border-bottom: 1px solid var(--borderColor);
        transition: background-color 0.2s ease, padding-left 0.25s var(--easeOut);
    }
    .contact-item:last-child {
        border-bottom: none;
    }
    .contact-item:hover {
        background-color: #f8fafc;
        padding-left: 8px;
        border-radius: 6px;
    }
    .contact-item p {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--silver);
        margin: 0;
    }
    .contact-item a {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 500;
        text-decoration: none;
        color: var(--textPrimary);
        transition: color 0.2s ease;
    }
    .contact-item a:hover {
        color: var(--accent);
    }
    .avatar {
        width: 176px;
        height: 176px;
        object-fit: cover;
        border-radius: 50%;
        border: 4px solid #ffffff;
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.12);
        transition: transform 0.4s var(--easeOut), box-shadow 0.4s var(--easeOut);
    }
    .self:hover .avatar {
        box-shadow: 0 14px 30px rgba(37, 99, 235, 0.16);
    }
    @media (max-width: 1100px) {
        .profile {
            display: flex;
            flex-direction: column;
            width: 100%;
            min-width: 0;
        }
        .other {
            display: flex;
            flex-direction: column;
            min-width: 0;
        }
        .self,
        .contact,
        .code-box {
            padding: 22px;
            min-width: 0;
            max-width: 100%;
        }
        .avatar {
            width: 136px;
            height: 136px;
        }
        .contact-item p,
        .contact-item a {
            font-size: 0.85rem;
            min-width: 0;
            overflow-wrap: anywhere;
        }
        .code-box {
            font-size: 0.82rem;
            overflow-x: auto;
            white-space: pre-wrap;
            word-break: break-word;
        }
    }
</style>