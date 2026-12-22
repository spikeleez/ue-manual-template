# UE Manual Template — Modular Documentation Hub & Showcase Kit

A **fork-ready, zero-lock-in** static site foundation built for creating high-craft documentation and product showcases for **Unreal Engine, Unity, Godot, and game-dev plugins**, hosted natively on **GitHub Pages**.

Works effortlessly in **two modes** from the same codebase:
- **Single-Plugin Manual** (keep 1 entry in `siteConfig.manuals`)
- **Multi-Plugin Documentation Hub** (add 2+ entries in `siteConfig.manuals` to unlock `/hub`, scoped sidebars, sidebar Manual Switcher, and per-manual accents)

> **Building with an AI Assistant?** This repository includes [`AGENTS.md`](./AGENTS.md) at the root — a standardized architectural & component guide so LLMs (Antigravity, Claude, Codex, Cursor, Copilot) stay 100% aligned with the kit's design tokens, interactive blocks, and GitHub Pages conventions.

---

## What's Inside the Kit

| Layer | Technology / Modules | Role |
| --- | --- | --- |
| **Core Framework** | **Astro 7** (Static Islands) + **TypeScript (strict)** + **React 19** + **MDX** | Fast static documentation with selective hydration for rich interactive blocks |
| **Workstation Shell** | Command rail, workspace bar, page inspector, mobile drawer | Keyboard-first navigation (`Ctrl/⌘ K`, `/`, `G` + letter), breadcrumbs, dark/light/system themes and a reader-selected accent |
| **Typography & Design** | **Inter** (optical variable) + **JetBrains Mono** + **Layered Vanilla CSS** | Dark/Light themes, 4 accent presets (`amber`, `cobalt`, `emerald`, `crimson`), zero utility-framework lock-in |
| **IDE Code Formatting** | **Shiki (`one-dark-pro` / `one-light`)** + IDE meta transformer | Language pills, filename bars (`title="..."`), line numbers, line highlights (`{4-7}`), diff highlighting, and Copy button |
| **Multi-Plugin Hub** | `/hub` (`HubCatalog`) + Sidebar Manual Switcher | Host 1 plugin manual or an entire studio catalog with category/engine filtering and per-manual accent colors |
| **UE Interactive Blocks** | `BlueprintGraph` (bundled `bue-render`), `BlueprintNode`, `ImageHotspots`, `RenderPassViewer`, `PerfChart`, `CVarTable`, `FileTree`, `ShortcutBar`, `Accordion` | Full interactive pan/zoom Unreal Blueprint graphs from raw `Ctrl+C` UE paste (offline + `blueprintue.com` embed), visual nodes, hotspots, GPU benchmarks, and CVars |
| **Media Showcase** | `ScreenshotFrame`, `ImageCompare`, `VideoShowcase`, `MediaGallery` | Fullscreen Lightbox, Before/After render slider, auto-pausing local MP4/WebM loops, and privacy-first YouTube/Vimeo click facades |
| **Spatial Motion** | Built-in engine + native View Transitions | Weighted scroll reactions, 3D tilting cards, parallax, cascading reveals and directional page transitions. Configurable per site, page, element and reader |
| **Motion & Particles** | **Motion 15** + **GSAP 3 + ScrollTrigger** + **Lenis** + Canvas `ParticleField` | Viewport reveals, scrubbed scroll choreography, smooth scroll, and 4 High-DPI particle presets (all respect `prefers-reduced-motion`) |
| **Static Search** | **Pagefind** (`Cmd/Ctrl+K`) + dev fallback | Full-text search scoped per manual, with no external service or API key |
| **Dev Console** | `/dev` (optional, static) | Drafts an announcement banner and lists page visibility. It has no login and stores nothing: publishing stays in GitHub |
| **GitHub Pages Ready** | Auto `GITHUB_REPOSITORY` subpath detection + `.nojekyll` + copy-ready workflow in docs | Zero-config subpath handling (`/repo-name/` or custom domain) whenever a fork enables GitHub Pages |

---

## Quickstart (Fork & Customize)

> **Prerequisites:** Node.js **22+**

1. **Fork** (or click **Use this template**) on GitHub, then clone your repository:
   ```bash
   git clone https://github.com/<your-user>/<your-plugin-docs>.git
   cd <your-plugin-docs>
   npm install
   ```

2. **Run locally:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:4321` — search, dark/light toggle, multi-plugin hub, particles, motion, and all MDX components work live.

3. **Customize in 4 places:**
   - **Site metadata, manuals (1 or many), nav, announcement & toggles:** `src/config/site.config.ts`
   - **Brand colors, surfaces & typography:** `src/styles/tokens.css`
   - **Documentation & release notes:** `src/content/docs/**/*.mdx` and `src/content/changelog/**/*.mdx`
   - **Screenshots, posters & videos:** `public/media/`

4. **Deploy to GitHub Pages (in your fork):**
   - Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** in your fork.
   - Copy the ready-to-use workflow snippet from `src/content/docs/guides/github-pages.mdx` into `.github/workflows/deploy.yml` and push to `main`.

---

## Scripts

```bash
npm run dev      # Start Astro dev server with HMR
npm run check    # Run Astro + TypeScript strict diagnostics
npm run build    # Build static site to dist/ and index with Pagefind
npm run preview  # Serve production dist/ locally (with live Pagefind search)
```

---

## License

Released under the [MIT License](./LICENSE). Fork freely for commercial or open-source Unreal Engine, Unity, and game-dev plugin documentation.
