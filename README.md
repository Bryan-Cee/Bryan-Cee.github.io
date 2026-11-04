# iamcee.com

Bryce Cee's personal website for frontend products, developer-platform work,
and engineering writing. Built with strict TypeScript, React, Vite, and React
Router. Public routes are prerendered to static HTML; there is no production
application server or contact-form service. Page visits are measured with Umami.

## Development

Use Node.js 22.22 or later within Node 22.

```bash
npm ci --include=dev
npm run dev
```

```bash
npm run check          # Router type generation and strict TypeScript
npm run lint           # ESLint, TypeScript, and React Hooks rules
npm run format:check   # Prettier
npm test               # Content validation and publishing rules
npm run build          # Static pages, sitemap, RSS, and 404 document
npm run preview        # Serve build/client at http://127.0.0.1:4173
npm run test:e2e       # Chromium behavior, accessibility, and print checks
```

Install the browser once with `npx playwright install chromium` before browser
tests. The test runner starts and stops its own preview server. No environment
variables are required.

The project-local `.npmrc` keeps registry-specific download URLs out of the
lockfile while retaining package versions and integrity hashes. Installation
uses the environment's configured registry; no global npm setting is changed.

### Theme and analytics

The header theme control switches between light and dark mode. Light remains the
default; an explicit choice is saved in browser storage when available and applied
before the styles load. Printing always uses a light palette, including the
two-page CV.

`src/root.tsx` loads the supplied Umami Cloud script in production builds. It uses
website ID `71252371-26d9-4dd5-85c7-551f3c225d86` without a hostname filter, so
Vercel preview and production visits share the same analytics property. The Vite
development server does not load it; a locally served production build does.
Browser tests block the tracker to avoid sending test pageviews. Umami handles
client-side navigation without additional pageview calls. Browser privacy tools
can block tracking. Analytics do not establish hiring conversions or replace a
review of applicable privacy obligations.

## Content

- [Codebase guide](CODEBASE_GUIDE.md) explains the file layout, build flow, and
  completed migration cleanup.
- `src/data/projects.ts` contains public project descriptions and approved work notes.
- `src/data/site.ts` contains identity, canonical domain, and contact links.
- `src/content/blog/` contains Markdown and MDX articles.
- `RESUME.md` is the master résumé, rendered at `/resume/` with print styles.
- `public/images/` contains project screenshots and clearly labeled placeholders.
- [Recruiter website research](docs/recruiter-website-research.md) records the
  evidence, sources, design recommendations, and research limits.
- [Article recommendations](docs/article-recommendations.md) contains six article
  plans for future writing, not published blog posts.

Microsoft work notes use approved descriptions and aggregate outcomes, without
internal links, code, or project identifiers. Do not copy raw research into
public content. Review each new employer-related statement for accuracy and
disclosure authorization. The 8.3% average-build and 6.7% P90 improvements are
separate measures, each expressed against the supplied 30-minute reference build;
they are not summed.

### Replace screenshot placeholders

The Finexapp and Travel FX images are labeled placeholders, not actual app UI.
In your editor, replace these files with real PNG screenshots:

- `public/images/finexapp.png`
- `public/images/travel-fx.png`

Keep the 1200-by-800 image dimensions to match the current rendering attributes.
Their paths and alternative text are in `src/data/projects.ts`, under the
`finexapp` and `travel-fx` entries. After replacing the files, update the
alternative text so it describes the real interface rather than a placeholder.
The images appear on the Work page and the individual project pages.

The CV uses `RESUME.md` as its master and prints in a two-page layout. External
web links use `WebsiteLink` so project buttons, source links, social links, and
Markdown links open a new tab with `noopener noreferrer`. Internal links and
email links keep their existing behavior.

### Publish an article

Create a file such as `src/content/blog/a-specific-title.mdx`:

```md
---
title: 'A specific, useful title'
description: 'An accurate search and social summary.'
publishedAt: '2026-11-04'
tags:
  - Frontend engineering
draft: true
---

Write the article here.
```

Use a unique, lowercase, hyphenated filename and a real `YYYY-MM-DD` date.
Set `draft: false` when ready. Drafts and future-dated posts are excluded from
indexes, client article chunks, prerendered routes, RSS, and the sitemap. A future date does not schedule
a deployment: a new build is needed for the post to appear. Metadata errors and
duplicate slugs stop the build instead of silently publishing incorrect content.
The draft flag is not private storage: source committed to a public repository
can still be read on GitHub.

The existing `/writing/` URLs are preserved. `/blog/` is a Vercel redirect to the
writing index. Markdown tables and code blocks are supported. Repository MDX is
trusted code, so review contributions before merging them.
Restart the development server after adding, renaming, or publishing an article
so the file-based route list is regenerated. Production builds always regenerate
that list.

After creating a Vercel preview, run the browser suite against its exact URL:

```bash
PREVIEW_URL=https://your-preview.vercel.app npm run test:e2e
```

This also checks Vercel's legacy redirects. Those hosting-only checks are skipped
by the local static server, which does not interpret `vercel.json`. Redirect
sources and destinations include trailing slashes to match CDN normalization.

## Vercel

`vercel.json` specifies:

- Framework preset: **Other** (the checked-in configuration is authoritative)
- Install command: `npm ci --include=dev`
- Build command: `npm run build`
- Output directory: `build/client`
- Per-route static HTML, trailing-slash URLs, and no blanket SPA fallback

After review, use an approved Vercel project to create a **preview**, not a
production deployment. Do not run `vercel --prod`, change domain ownership, or
modify DNS without separate approval. The production canonical domain remains
`https://iamcee.com`.

When Git deployment is intentionally enabled, Vercel builds changes from the
connected repository. Keep drafts marked as drafts before pushing. The GitHub
Actions workflow performs validation only; it no longer deploys to Azure.
Existing Azure resources and secrets are not modified by these file changes.
