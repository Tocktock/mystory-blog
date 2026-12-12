# Ji Yong’s Midnight Observatory

[ji-yong.com](https://ji-yong.com) is a static Astro blog with Korean and English posts, reading series, music, and a photo gallery of 만냥이 and 구름이. The site uses Noto Serif KR and DM Mono on a dark star field.

## Local development

Use Node.js 22.12 or newer and run these commands from the project root.

```sh
npm ci
npm run dev
```

The development server normally listens on `http://localhost:4321/`. Stop it before starting the preview or running the browser checks on that port.

To test search, build the static site and serve the result.

```sh
npm run build
npm run preview
```

The build generates Open Graph cards, RSS and the sitemap. The postbuild step checks sitemap coverage and creates the Pagefind index. Visit `/search/?q=kubernetes` in the preview to check the results. Rebuild after changing content.

## Fonts

Development uses the full Fontsource stylesheets. For production, `scripts/build-blog-fonts.mjs` reads the rendered HTML and creates smaller Noto Serif KR files for the homepage, archives, and longer articles. Browsers share the files across pages. Search loads the full character map when readers type non-ASCII text or when it starts fetching result excerpts. This covers characters that appear only in code or in the reader’s query.

If you change the heading or emphasis weights, check the matching rules in `collect` and preview an article with Korean headings, bold text, and a summary. The build generates the font files, their license, and a stylesheet versioned with the same revision as `build-info.json`.

## Content and search

- Posts in `src/content/blog/<topic>/<slug>.md` or `.mdx` appear at `/records/<topic>/<slug>/`. The path also determines the share image URL.
- `src/content.config.ts` requires `title`, `description`, and `pubDate`. Body edits use `updatedDate` for the article, structured data, and sitemap.
- The category and series slugs come from `src/data/categories.ts` and `src/data/series.ts`. Posts without explicit tags use the topic directory for their tag.
- The default language is Korean. Setting `lang: en` marks the article, structured data, and search result as English.
- One Pagefind index serves both languages through the Korean search page. `data-pagefind-body` selects original content, including series introductions. Listings and the error page stay out of results. Readers can still browse records, series, and tags if search is unavailable.
- Pagefind 1.6.0 suppresses index download errors, which can return incomplete results. `scripts/build-search.mjs` uses the Node API to let both browser runtimes report the failure so readers can retry. The build stops if the expected code changes. When upgrading Pagefind, check whether the workaround can be removed and run the interrupted-download tests.

## Verification

Install Playwright Chromium once with `npx playwright install chromium`. Lighthouse also needs Chrome.

| Command | What it checks |
| --- | --- |
| `npm run lint` | ESLint for TypeScript and Astro |
| `npm run format:check` | Prettier formatting |
| `npm run check` | Astro type and template diagnostics |
| `npm run test:contracts` | Source contracts |
| `npm run test:e2e` | Static build and Playwright browser tests |
| `npm run audit:web` | Build, publication safety, local references, Lighthouse, axe, keyboard navigation, responsive layouts, and an HTTP link crawl |

Audit results and screenshots are written to `.reports/`. The HTTP crawl covers local links. External citations and localhost examples in historical posts are outside that check.

## Sharing and discussion

### Open Graph Images

- OpenGraph/Twitter previews are generated automatically at build time via [`astro-og-canvas`](https://github.com/delucis/astro-og-canvas).
- Each blog post renders a card at `/og/<slug>.png`. These URLs are wired into the head metadata and BlogPosting JSON-LD. Pages that are not posts share `/og/site.png`.
- Cards draw the title and description in Noto Serif KR (read from the installed `@fontsource/noto-serif-kr` package, so the build needs no font download) over `src/assets/observatory/og-background.jpg`.
- Regenerate that backdrop with `node scripts/create_observatory_art.mjs og-background`.
- Customize per-post visuals by adding a `heroImage` in frontmatter (used on-page and as a secondary image in structured data).

### Comments (Giscus)

Comments are powered by [Giscus](https://giscus.app). Add the following environment variables to your `.env` (or deployment secrets) after enabling Giscus on the target GitHub repository Discussion category.

```
PUBLIC_GISCUS_REPO=Tocktock/mystory-blog
PUBLIC_GISCUS_REPO_ID=<repo-id>
PUBLIC_GISCUS_CATEGORY=<discussion-category-name>
PUBLIC_GISCUS_CATEGORY_ID=<discussion-category-id>
```

The optional settings below show their defaults.

```
PUBLIC_GISCUS_MAPPING=title
PUBLIC_GISCUS_LANG=ko
PUBLIC_GISCUS_THEME=transparent_dark
PUBLIC_GISCUS_STRICT=1
PUBLIC_GISCUS_REACTIONS_ENABLED=1
PUBLIC_GISCUS_EMIT_METADATA=0
PUBLIC_GISCUS_INPUT_POSITION=bottom
PUBLIC_GISCUS_LOADING=lazy
```

If configuration is incomplete, readers see a short availability message in the article’s language.

The site is dark only, so leave `PUBLIC_GISCUS_THEME` unset (or set it to a dark theme). A deployment value such as `light` overrides the `transparent_dark` default.

## Credit

This theme is based off of the lovely [Bear Blog](https://github.com/HermanMartinus/bearblog/).
