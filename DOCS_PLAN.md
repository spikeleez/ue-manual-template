# Documentation plan

The brief and the progress of this site in one file. People and coding assistants both work
from it. The steps are explained in `AGENTS.md`, section 5.

**How to use it:** fill in what you know in part 1 (short notes are fine) and ask your
assistant to continue. It completes the rest from the plugin's source, asks you what it
cannot find, and waits for your OK on part 3 before writing pages.

---

## 1. Brief

| Question | Answer |
| --- | --- |
| Plugin name | |
| What it does, in one sentence | |
| Who reads this (artists, designers, programmers, all) | |
| Where the source is (folder or repository) | |
| Engine versions and platforms | |
| Current version | |
| Language of the documentation (`en`, `pt-BR`, ...) | |
| One manual, or a hub with several | |
| Links (Fab, repository, Discord, support) | |
| Accent color (amber, cobalt, emerald, crimson, custom) | |
| Images, videos and Blueprints available (folder) | |
| Must be covered | |
| Must NOT be published | |

## 2. Facts and open questions

Facts found in the source, each with the file it comes from. Pages may only state what is
listed here or answered below.

| Fact | Source |
| --- | --- |
| | |

Questions for the owner of the plugin:

| Question | Answer |
| --- | --- |
| | |

## 3. Pages

One row per page. `Template` is a file in `templates/pages/`. `Status` is one of: planned,
writing, review, done.

| # | File in `src/content/docs/` | Title | Section | What the reader can do afterwards | Template | Blocks | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | planned |

- [ ] The owner approved this list

## 4. Images still needed

| File in `public/media/` | What it must show | Page | Ready |
| --- | --- | --- | --- |
| | | | |

## 5. Progress

- [ ] Mode set to `cleared`
- [ ] Brief complete, open questions answered or marked as unknown
- [ ] `src/config/site.config.ts` filled in, no TODO left
- [ ] `public/favicon.svg` replaced
- [ ] Every page written and marked as done
- [ ] First release in `src/content/changelog/`
- [ ] `npm run verify` passes
- [ ] Owner reviewed the site in the browser
