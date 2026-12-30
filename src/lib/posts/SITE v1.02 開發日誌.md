---
title: "【SITE v1.02】Dev Log"
author: "waffle"
date: "2026.12.30"
tags: ["svelte","web","log"]
---
## 1. Moving from v1.01 to v1.02

While **SITE v1.01** established the initial rebuild on Svelte, **v1.02** focuses on refining the details—tightening visual consistency, improving interaction polish, reorganizing content modules, and resolving real production issues encountered when preparing static deployment to GitHub Pages.

The goal of this iteration is not to add unnecessary visual noise, but to make the existing structure clearer, lighter to maintain, and more comfortable to browse on both desktop and mobile devices.

## 2. Layout, Visual Direction, and Motion

This update keeps a calm white-and-blue palette with frosted-glass surfaces, while adopting sharper geometry and more consistent alignment across sections:

- **Hero & Profile**: Replaced the CSS hero background with a responsive `<picture>` element using separate desktop and mobile WebP images, streamlined the identity card layout, and unified corner-bracket styling through a shared `.corner-card` class.
- **Gallery**: Removed rounded corners on gallery cards and the lightbox panel, added pure black borders to thumbnails, introduced a light frosted-glass hover overlay (`OPEN ARTWORK`) restricted to pointer devices, and added anti-accidental-touch rules (disabling drag and mobile tap highlight) without blocking normal desktop right-click behavior.
- **Posts**: Replaced traditional outline folder/file icons with fixed-width terminal-style `DIR` and `MD` monospace tags so every title aligns cleanly on the same vertical axis.
- **In Progress**: Unified row spacing and fixed column widths so status badges, titles, and progress meters line up neatly. Progress bars and percentage labels now animate smoothly in sync from `0%` using `requestAnimationFrame` when scrolled into view.
- **Subtle Motion & Accessibility**: Adjusted homepage `reveal` thresholds so sections reappear promptly while scrolling back, respected `prefers-reduced-motion` across animations and smooth scrolling, and used semantic elements such as `<footer>` and `aria-pressed` on tag filters.

## 3. Content Structure, Performance, and Fixes

Under the hood, several components and build details were cleaned up to support future expansion:

- **Modular Data Sources**: Rebuilt `IN PROGRESS` around standalone JSON files loaded from `src/lib/in-progress/*.json`, automatically calculating completion percentages with subtask support and opening each row as a structured report modal.
- **Series & Reading Experience**: Organized multi-part Markdown articles using `_series.json`, standardized UI labels to English (`Series`, `Folder`, `posts`, `Previous` / `Next`), and fixed the article reading progress bar so it reliably reaches `100%` at the bottom of the page.
- **Code Reuse & Leaner Loading**: Extracted a shared `portal` Svelte action for modals (`Gallery` and `Progress`), consolidated shared subpage styles into `src/app.css`, scoped `Loading.svelte` preloading strictly to the homepage, and removed the unused `@sveltejs/enhanced-img` package.
- **Production & Deployment Fixes**: Resolved missing frosted-glass effects on preview and GitHub Pages builds by placing `-webkit-backdrop-filter` before standard `backdrop-filter` for Vite 8's CSS minifier. Also updated Open Graph URLs to `site-v1.02`, fixed `static/.nojekyll` to be an empty file, corrected `#lib` in `package.json`, and verified static prerendering with `@sveltejs/adapter-static`.

## 4. Next Steps

Planned updates for future iterations include:

- Adding expandable standalone pages and completed project showcases.
- Integrating a lightweight, serverless comment system (such as GitHub Discussions / Giscus).
- Further optimizing image assets (e.g. resizing the favicon and recompressing the mobile banner) and adopting cleaner image handling workflows for Markdown posts.
- Splitting article metadata from full post bodies so the main bundle stays small as the article archive grows.

## 5. AI-Assisted Development Disclosure

Consistent with the approach documented in v1.01, AI tools were used during development to assist with code review, refactoring, diagnosing build and CSS behavior, and drafting documentation. All design choices, content adjustments, and final checks were reviewed and decided manually.

**Related Link:**  
- [SVELTE official website](https://svelte.dev/)
- [SvelteKit Documentation](https://svelte.dev/docs/kit)
