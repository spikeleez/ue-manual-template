# UE Manual Template — Modular Documentation & Showcase Kit

A **fork-ready, zero-lock-in** static site foundation built for creating high-craft documentation and product showcases for **Unreal Engine, Unity, Godot, and game-dev plugins**, hosted natively on **GitHub Pages**.

Unlike opinionated doc themes that trap you in rigid templates or hardcoded branding, every part of this kit is modular, typed, and driven by two files: `src/config/site.config.ts` and `src/styles/tokens.css`.

---

## What's Inside the Kit

| Layer | Technology | Role |
| --- | --- | --- |
| **Core Framework** | **Astro 7** (Static Islands) + **TypeScript (strict)** | Zero-JS static docs by default with selective hydration for interactive showcases |
| **Interactive UI & Docs** | **React 19** + **MDX** | Drop interactive components directly into Markdown documentation |
| **Animations & Scroll** | **Motion 15** + **GSAP 3 + ScrollTrigger** + **Lenis** | Declarative viewport reveals, scrubbed scroll choreography, and optional smooth scroll (all respect `prefers-reduced-motion`) |
| **Ambient Particles** | Custom High-DPI **Canvas 2D `ParticleField`** | Zero-dependency particles (`embers`, `dust`, `constellation`, `nodes`) that auto-pause off-screen and inherit your active theme accent |
| **Media Showcase** | `ScreenshotFrame`, `ImageCompare`, `VideoShowcase`, `MediaGallery` | Fullscreen Lightbox zoom, Before/After render pass slider, auto-pausing local MP4/WebM loops, and privacy-first YouTube/Vimeo click facades |
| **Game-Dev Doc Blocks** | `CodeTabs`, `ParamTable`, `EngineCompat`, `Callout`, `Steps` | C++/Blueprint/INI/C# tabs, `UPROPERTY` tables, dual-theme Shiki highlighting + one-click Copy |
| **Static Search** | **Pagefind** (`Cmd/Ctrl+K`) + dev fallback | Sub-millisecond full-text offline search on GitHub Pages with zero API keys |
| **Design System** | **Layered Vanilla CSS** (`@layer` + Custom Properties) | Dark/Light themes, 4 built-in accent presets (`amber`, `cobalt`, `emerald`, `crimson`), zero utility-framework lock-in |
| **CI / CD & Security** | GitHub Actions (`deploy.yml`, `ci.yml`) + Dependabot | Automatic GitHub Pages subpath detection, typechecks, and least-privilege deploys |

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
   Open `http://localhost:4321` — search, dark/light toggle, particles, motion, and all MDX components work live.

3. **Customize in 3 places:**
   - **Site metadata, navigation & feature toggles:** `src/config/site.config.ts`
   - **Brand colors, surfaces & typography:** `src/styles/tokens.css`
   - **Documentation & release notes:** `src/content/docs/**/*.mdx` and `src/content/changelog/**/*.mdx`
   - **Screenshots, posters & videos:** `public/media/`

4. **Deploy to GitHub Pages:**
   - In your fork go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
   - Push to `main`. The workflow automatically resolves your repository subpath (`/repo-name/`), verifies types, builds static HTML + Pagefind search index, and deploys.

---

## Forking Checklist

- [ ] Update `site`, `engine`, `nav`, and `footer` in `src/config/site.config.ts`
- [ ] Pick your accent preset (`amber`, `cobalt`, `emerald`, `crimson`, or `custom`) in `src/config/site.config.ts` / `src/styles/tokens.css`
- [ ] Replace demo captures in `public/media/` with your own plugin screenshots or `.mp4` loops
- [ ] Replace or expand the MDX docs in `src/content/docs/` and changelog entries in `src/content/changelog/`
- [ ] Customize `src/pages/index.astro` (or swap any section freely — nothing is coupled)
- [ ] Enable **GitHub Actions** under **Settings → Pages**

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
