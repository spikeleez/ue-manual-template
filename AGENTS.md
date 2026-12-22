# AGENTS.md — AI Assistant Guide for `ue-manual-template`

> **Purpose:** This file standardizes how AI coding assistants (Antigravity, Claude, Codex, Cursor, Copilot, etc.) build and maintain documentation sites forked from **UE Manual Template**. Read this file before modifying layouts, styles, configuration, or writing new documentation pages.

---

## 1. Mission & Design Philosophy

This repository is a **fork-ready, zero-lock-in static documentation and product showcase kit** for **Unreal Engine, Unity, Godot, and game-dev plugins**, deployed to **GitHub Pages**.

It supports two first-class modes from the exact same codebase:
1. **Single-Plugin Manual Mode:** Keep **1 entry** in `siteConfig.manuals` (`src/config/site.config.ts`). The sidebar manual switcher stays hidden automatically.
2. **Multi-Plugin Documentation Hub Mode:** Add **2+ entries** in `siteConfig.manuals`. The site automatically enables the filterable `/hub` catalog, scoped sidebars per manual, Prev/Next pagination per manual, and optional per-manual accent colors (`amber`, `cobalt`, `emerald`, `crimson`, `custom`).

### Non-Negotiable Principles
- **No Hardcoding:** Never hardcode plugin names, repo URLs, engine versions, or navigation items inside layouts or components. Always read from `src/config/site.config.ts` or frontmatter.
- **No Utility-Framework Lock-In:** This project uses **layered Vanilla CSS** (`@layer reset, tokens, base, layout, prose, components, motion, utilities;`) with semantic CSS Custom Properties in `src/styles/tokens.css`. **Do NOT install Tailwind CSS** unless the user explicitly asks for it.
- **Studio-Grade Restraint:**
  - Typography is **Inter** for **everything in the UI, headings, labels, badges, tables, and body text** (with OpenType features `cv02`, `cv03`, `cv04`, `cv11`), and **JetBrains Mono** **exclusively for code** (`<pre>`, `<code>`, `<kbd>`, C++/HLSL signatures, file paths, and API symbols). Never apply `font-mono` / `.mono` to regular UI headings, eyebrows, or buttons.
  - Avoid visual clichés: no purple-on-dark neon gradients, no pulsing "new" pill badges above hero headlines, no gradient text fills on keywords, no distracting grid/mesh wallpaper backgrounds, and no excessive card nesting.
  - Every new UI block MUST look legible and high-contrast in **both** `[data-theme="dark"]` and `[data-theme="light"]`.
  - Every animation MUST stop when motion is off: `getMotionLevel()` from `src/utils/motion.ts` in scripts, `useMotionOff()` in React. Both cover `prefers-reduced-motion` and the reader's own setting.
- **Workstation look:** 1px hairlines, flat surfaces, small radii, one accent. Depth comes from `--bg-*` steps; shadows are only for popovers, modals and cards lifted by hover. Use the accent for state and actions, not decoration. Text in the accent color MUST use `--accent-text` (never `--accent`), and text on an accent fill MUST use `--accent-ink`.
- **Keyboard-first:** Every interactive block works with the keyboard and keeps a visible focus ring. Modals are native `<dialog>` elements opened with `showModal()`.
- **GitHub Pages Subpath Safety:** Every internal route (`href`) and static asset (`public/media/...`) MUST pass through `withBase()` from `src/utils/url.ts`. Plain Markdown links and images (`[x](/docs/y)`) are prefixed at build time by `astro.config.mjs`; raw HTML and component code are not. Never assume the site is hosted at `/`; forks are commonly hosted at `https://<user>.github.io/<repo-name>/`.

---

## 2. Repository Map

```text
├── AGENTS.md                        # You are here — AI architecture & standards contract
├── astro.config.mjs                 # Auto GitHub Pages site/base + Shiki IDE code transformer
├── src/
│   ├── config/site.config.ts        # Single source of truth: branding, manuals[], nav, features
│   ├── config/motion.ts             # Spatial motion tuning: weight per selector, spring physics
│   ├── config/icons.ts              # Stroke icon paths used by the shell (`IconName`)
│   ├── content.config.ts            # Zod schemas for `docs` and `changelog` collections
│   ├── utils/
│   │   ├── url.ts                   # `withBase()`, `stripBase()`, `isActivePath()`
│   │   ├── nav.ts                   # Hub mode, rail destinations, breadcrumbs
│   │   └── docs.ts                  # Manual-scoped sidebar builder & prev/next pagination
│   ├── scripts/motion.ts            # Spatial motion engine: weight, reveal, tilt, parallax, float
│   ├── scripts/glide.ts             # Gliding highlight of `[data-glider]` menus
│   ├── scripts/transition.ts        # Same-page view transitions (theme switch, hub filter)
│   ├── scripts/shell.ts             # Theme, accent, drawers, copy buttons, shortcuts, smooth scroll
│   ├── layouts/
│   │   ├── BaseLayout.astro         # HTML shell: command rail, workspace bar, mobile bar, theme boot
│   │   └── DocsLayout.astro         # Docs shell: manual switcher, sidebar, prose, page inspector
│   ├── pages/
│   │   ├── index.astro              # Modular landing showcase (freely editable/removable)
│   │   ├── hub.astro                # Multi-plugin Documentation Hub directory
│   │   ├── docs/index.astro         # Auto-discovered docs overview
│   │   ├── docs/[...slug].astro     # Static dynamic route for all MDX docs
│   │   ├── changelog.astro          # Release timeline (`changes[]` rows from frontmatter)
│   │   ├── dev/[...slug].astro      # Optional static Dev Console (`features.devConsole`)
│   │   ├── search-index.json.ts     # Search suggestions, and full search during `npm run dev`
│   │   └── 404.astro                # Static 404 page for GitHub Pages
│   ├── content/
│   │   ├── docs/**/*.{md,mdx}       # Documentation pages (auto-routed & Pagefind-indexed)
│   │   └── changelog/**/*.{md,mdx}  # Release notes
│   ├── styles/
│   │   ├── index.css                # Strict CSS cascade layer order
│   │   ├── tokens.css               # All colors, dark/light surfaces, accent presets, typography
│   │   ├── reset.css / base.css     # Reset, reduced-motion safety, typography, focus rings
│   │   ├── layout.css               # Rail, workspace bar, docs grid, drawers, inspector, footer
│   │   ├── components.css           # All kit blocks, media frames, code windows, search, Hub
│   │   ├── motion.css               # Card depth, entrances, page transitions
│   │   └── prose.css                # Markdown typography
│   └── components/                  # See Component Inventory below
├── public/
│   ├── blueprints/                  # Raw UE Blueprint clipboard files for BlueprintGraph
│   ├── media/                       # Screenshots, posters, local .mp4/.webm viewport loops
│   ├── vendor/bue-render/           # Bundled MIT blueprintUE renderer assets
│   ├── favicon.svg
│   └── .nojekyll                    # Required so GitHub Pages serves `_astro/` assets
```

---

## 3. Built-In Component Inventory (Prefer These Before Building Custom Ones)

Always hydrate React islands (`.tsx`) with `client:visible` (below the fold) or `client:load` / `client:idle` (above the fold). Astro components (`.astro`) require no client directive and ship zero JS.

### Visual Media & Showcase (`src/components/media/`)
| Component | Type | Best Use Case |
| --- | --- | --- |
| `ScreenshotFrame` | React | Framed editor/viewport screenshot with click-to-zoom fullscreen Lightbox (`chrome="editor" \| "clean"`) |
| `ImageCompare` | React | Interactive Before/After drag & keyboard slider (Clay vs Lit, Default vs Plugin Shader, LOD0 vs LOD3) |
| `RenderPassViewer` | React | Multi-tab viewport pass switcher (3+ render buffers, lighting modes, or states) + Lightbox |
| `ImageHotspots` | React | Annotated editor screenshot with numbered clickable hotspot pins (`x%`, `y%`, `title`, `description`) |
| `VideoShowcase` | React | Local auto-pausing `.mp4`/`.webm` (`ambientLoop={true}` for GIF replacement) OR privacy-first YouTube/Vimeo click facade |
| `MediaGallery` | React | Responsive multi-image grid with keyboard-navigable multi-slide Lightbox |

### Unreal Engine / Game-Dev Documentation Blocks (`src/components/docs/`)
| Component | Type | Best Use Case |
| --- | --- | --- |
| `BlueprintGraph` | React | Full interactive, zoomable/pannable Unreal Blueprint Graph powered by bundled MIT `bue-render` (`public/vendor/bue-render/`). Accepts raw UE `Ctrl+C` clipboard text (`code`), saved files (`src="/blueprints/*.txt"`), or remote `blueprintId` (`blueprintue.com/render/<id>/`). Includes one-click **Copy for UE** + fullscreen. |
| `BlueprintNode` | Astro | Compact single-node Blueprint API diagram (`kind`: `function \| pure \| event \| macro \| latent`, color-coded pins, optional `cppSignature`) |
| `PerfChart` | React | Animated GPU/CPU/VRAM/Draw-Call benchmark bar chart comparing Baseline vs Plugin with `%` deltas |
| `CVarTable` | React | Searchable, category-filterable Console Variable (`r.MyPlugin.*`) table with one-click copy command |
| `CodeTabs` | React | Multi-workflow IDE code switcher (Unreal C++ / Blueprint Flow / `DefaultEngine.ini` / HLSL / Unity C#) with syntax highlighting & Copy |
| `ParamTable` | Astro | Structured `UPROPERTY`, Blueprint Pin, or API parameter table (`name`, `type`, `default`, `required`, `description`) |
| `FileTree` | Astro | IDE-style `.uplugin` / module folder structure with badges (`Runtime`, `Editor`, `HLSL`) and highlighted rows |
| `ShortcutBar` | Astro | Editor hotkey / shortcut cheat-sheet grid |
| `Accordion` | React | Native `<details>` panels for Troubleshooting, Packaging Error, and Migration FAQ panels |
| `EngineCompat` | Astro | Engine version & platform badge strip (`UE 5.3–5.5`, `Win64`, `Linux`, `macOS`) |
| `Callout` | Astro | Semantic callout box (`variant`: `note \| tip \| warning \| danger \| engine`) |
| `Steps` + `StepItem` | Astro | Numbered installation / setup guides |
| `FeatureCard` | Astro | Clean modular link or capability card |

### Conventions for New Blocks
- Put `kit-block` on the root element: it sets the vertical rhythm inside prose.
- Style it in `src/styles/components.css`, reusing `.frame`, `.code-head`, `.tag`, `.chip`, `.pill`, `.copy-btn` and `.btn` before adding classes. No inline styles, except values computed from props.
- React islands: copy with `useCopy()` and move between tabs with `handleTabKeys` (`src/components/ui/`); fullscreen images go through `media/Lightbox.tsx`.
- Render meaningful HTML on the server, so content is searchable and readable without JavaScript.

### Motion, Scroll & Ambient FX (`src/components/motion/`, `src/components/fx/`)

**Spatial motion is on everywhere by default** (`siteConfig.motion`). New cards join it with attributes: `data-tilt` (3D), `data-float` (idle hover, needs `motion.float: true`, off by default), `data-parallax` (image sliding in a clipped frame), `data-enter` (children arrive in sequence on load), `data-weight="0..1"` (scroll reaction), `data-still` (opt out). New page-level blocks get a weight by adding a selector to `MOTION_TARGETS` in `src/config/motion.ts`. Rules:
- The engine owns inline `transform` and `opacity` on its targets. A `transform` set in CSS is overwritten there: use `data-z` for a fixed depth in px. Never animate those on the same element with a CSS transition or another library; wrap it instead.
- A `[data-tilt]` element must not use `overflow: hidden` if its children use `translateZ()` (it flattens the 3D).
- **Smooth, never bouncy:** ease out or use a critically damped spring. Hide the old content before showing the new one: two overlapping texts read as a glitch.
- **A click never makes the page jump:** a block that changes size uses `useSmoothHeight()` (React) or an animated `::details-content` (native `<details>`), and tabs use `useTabMarker()`.
- **Never block, never collide:** the reader can click anything at any time. Prefer CSS transitions (they turn around by themselves) over keyframes; in scripts start from the value on screen, cancel your own running animation, and let the last choice win. Whole-page changes go through `withTransition()`, which also delivers clicks made meanwhile; lists that filter or reorder use `rearrange()`; stacked images use `useCrossfade()`.
- **Frame rate:** never write `inherit` inside a moving element (`border-radius: var(--card-radius)` instead), never run a CSS or WAAPI animation on a target itself, never animate `box-shadow`, and never read layout in the loop. Each of these restyles or repaints cards on every frame.
- Sticky and fixed panels (rail, sidebar, inspector) stay still: no weight, no tilt.
- Text stays heavy (weight 0.7 or more) and never floats inside documentation prose.
- `PageTransitions.astro` must stay above every stylesheet in `<head>`.

| Component | Type | Best Use Case |
| --- | --- | --- |
| `Spatial` | Astro | Puts any content into the spatial system (`weight`, `tilt`, `float`, `still`) |
| `Reveal` | React | Viewport entrance reveal powered by Motion (`direction`, `distance`, `delay`, `duration`) |
| `ScrollChoreography` | React | Scrubbed GSAP ScrollTrigger effects (`effect`: `scale-in \| parallax \| lift`) |
| `ParticleField` | React | Zero-dependency High-DPI Canvas 2D particles (`preset`: `embers \| dust \| constellation \| nodes`) |

---

## 4. IDE Code Block Formatting Conventions

All Markdown/MDX fenced code blocks use **Shiki** (`one-dark-pro` in dark mode, `one-light` in light mode) with our built-in IDE transformer in `astro.config.mjs`, which renders the whole window (dots, filename, language, Copy) at build time:

- **Add a filename header:** `` ```cpp title="Source/MyPlugin/Public/MySubsystem.h" ``
- **Highlight specific lines:** `` ```cpp title="MyActor.cpp" {3,7-9} ``
- **Show diff additions/removals:** Use `` ```diff `` or add `// [!code ++]` / `// [!code --]` inline comments.
- **Line numbers:** Enabled automatically on multi-line code blocks (`>= 3` lines); pass `no-numbers` in fence metadata to hide them on ASCII diagrams or shell snippets.

---

## 5. How to Build a User's Plugin Site on Top of This Template

When a user forks this repo and asks you to build documentation for their plugin(s):

1. **Update `src/config/site.config.ts` first:**
   - Set `site.name`, `site.mark`, `site.hubLabel`, `site.tagline`, `site.description`, `site.lang` (e.g. `'pt-BR'` or `'en'`).
   - Update `engine` (`name`, `versions`, `platforms`, `repositoryUrl`, `editDocsBaseUrl`).
   - Configure `manuals[]`:
     - **Single plugin:** Replace the 3 sample entries with 1 entry for the user's plugin (`id: 'main'`).
     - **Multi-plugin Hub:** Add one entry per plugin, each with its own `id`, `category`, `version`, `engineVersions`, `entryHref`, and optional `accent`.
   - Edit `nav` (each entry needs an `icon`), `footer`, and optionally `announcement`. Set `features.devConsole: false` to drop `/dev`.
   - Adjust `theme.accent` (`amber`, `cobalt`, `emerald`, `crimson`, or `custom` in `src/styles/tokens.css`).
2. **Clean out starter sample docs:**
   - Replace/remove starter pages under `src/content/docs/` (`samples/*`, `components/*`, etc.) once the user's real docs are authored.
   - Replace demo captures in `public/media/` with the user's real screenshots/videos.
3. **Author rich MDX documentation:**
   - Every doc needs valid frontmatter matching `src/content.config.ts` (`title`, `description`, `manual`, `section`, `order`).
   - Pick the right visual components for the plugin domain:
     - **Rendering / Shaders / Lighting:** `ImageCompare`, `RenderPassViewer`, `PerfChart`, `CVarTable`, HLSL code blocks.
     - **World Building / Foliage / Procedural:** `ImageHotspots`, `BlueprintNode`, `ShortcutBar`, `VideoShowcase` (`ambientLoop={true}`).
     - **C++ Systems / Networking / AI:** `CodeTabs`, `ParamTable`, `FileTree`, `BlueprintNode`, `Callout`, `Accordion`.
4. **Customize `src/pages/index.astro`:**
   - Keep the modular section rhythm (Hero -> Visual Showcase -> Capabilities/Hub -> Quickstart), adapting copy and visuals to the user's plugin/studio.
5. **Always Verify Before Finishing:**
   ```bash
   npm run check   # Must pass with 0 errors
   npm run build   # Builds static HTML + Pagefind search index in dist/
   ```
   Also verify no internal link or image path bypasses `withBase()` when deploying to a GitHub Pages subpath.
