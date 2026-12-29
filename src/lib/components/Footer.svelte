<footer class="footer">
    <p>© {new Date().getFullYear()} WAFFLE / PANCAKE · ALL RIGHTS RESERVED · SITE v1.02</p>
</footer>

<style>
    .footer {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-top: 84px;
        padding: 24px 16px;
        width: 100%;
        border-top: 1px solid var(--borderColor);
        color: var(--silver);
        font-size: 0.85rem;
        letter-spacing: 0.06em;
        background: rgba(255, 255, 255, 0.6);
    }
    .footer p {
        margin: 0;
        text-align: center;
    }
    @media (max-width: 1100px) {
        .footer {
            margin-top: 56px;
            padding: 18px 12px;
            font-size: 0.72rem;
        }
    }
</style>