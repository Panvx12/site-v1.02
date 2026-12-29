<script>
    import Contact from "#lib/dataset/contact.json";
    import avatar from "#lib/assets/avatar.webp";

    const tags = ['STUDENT', 'EE', 'LEARNING', 'CODE'];
    const profileSnippet = `#include <stdio.h>
typedef struct {
    char name[10];
    char role[20];
} Profile;
int main() {
    Profile me = {"WAFFLE","STUDENT @ NFUEE"};
    printf("%s %s", me.name, me.role);
    return 0;
}`;
</script>

<section class="profile">
    <div class="self corner-card">
        <img class="avatar" src={avatar} alt="avatar" width="176" height="176" decoding="async" />
        <h2>鬆餅</h2>
        <p class="annotation">WAFFLE / PANCAKE</p>
        <p>
            I am a university student from Taiwan, currently studying Electrical Engineering at National Formosa University.
            I have a strong interest in programming and software development.
            I enjoy learning new technologies through hands-on projects and practical experience.
        </p>
        {#each tags as tag (tag)}
            <span class="tag-box">{tag}</span>
        {/each}
    </div>
    <div class="other">
        <div class="contact corner-card">
            <h2>CONTACT</h2>
            {#each Contact as contact (contact.platform)}
                <div class="contact-item">
                    <p>{contact.platform}</p>
                    <a href={contact.link} target="_blank" rel="noopener noreferrer">{contact.username}</a>
                </div>
            {/each}
        </div>
        <div class="code-box corner-card">
            <pre><code>{profileSnippet}</code></pre>
        </div>
    </div>
</section>

<style>
    .profile {
        --corner-inset: 8px;
        --corner-opacity: 0.55;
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
            box-shadow 0.3s var(--easeOut),
            border-color 0.3s ease;
    }
    .self:hover,
    .contact:hover,
    .code-box:hover {
        border-color: #cbd5e1;
        box-shadow: var(--shadowMd);
    }
    .self {
        overflow-wrap: break-word;
    }
    .self h2 {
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
            border-color 0.25s var(--easeOut);
    }
    .tag-box:hover {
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
    .code-box pre {
        margin: 0;
        font-family: inherit;
        white-space: pre-wrap;
        word-break: break-word;
    }
    .code-box code {
        font-family: inherit;
    }
    .contact {
        overflow-wrap: break-word;
    }
    .contact h2 {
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
        transition: box-shadow 0.4s var(--easeOut);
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
        }
    }
</style>
