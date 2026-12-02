# bryce cee. — portfolio & blog

Personal site for Bryce Cheruiyot, built with [Astro](https://astro.build). Static HTML, almost no JavaScript, blog posts written in Markdown.

## Run it

Requires Node.js 22.23.4 or newer.
The repository pins Node.js 24.22.2 in `.nvmrc`; CI uses that version too.

```bash
npm ci --include=dev
npm run dev      # http://localhost:4321, drafts visible
npm run build    # production build into dist/
npm run preview  # serve the production build locally
npm run check   # type-check Astro, TypeScript and content
npm run format:check
npm run test:e2e # browser checks against the production build
```

Run `npx playwright install chromium` once before the browser checks. Build first;
the tests start and stop the Astro preview server automatically.
Set `PREVIEW_URL` to test an existing deployment instead.

## Analytics

Production builds load the same Umami Cloud tracker as the previous site, using
website ID `71252371-26d9-4dd5-85c7-551f3c225d86`. There is no hostname filter,
so preview and production visits use the same analytics property.
Tracking is disabled in `npm run dev`. Browser tests block Umami requests to
avoid recording test pageviews. The tracker is deferred and fetched at low
priority so it does not block page rendering.

## Theme

The portfolio and blog follow the system color scheme by default. The circular
theme button switches immediately between light and dark. An override persists
in browser storage and syncs across tabs. Toggling back to the current system
theme clears the override and restores automatic changes. Without JavaScript,
pages still follow the system preference.

On mobile, the compact header opens a full-screen, numbered navigation menu.
Escape, the close button, and navigation links dismiss it. The same navigation
tree is restored inline on desktop; links remain usable without JavaScript.

## Write a blog post

1. Copy `src/content/blog/_template.md` to a new file, e.g. `src/content/blog/my-post.md`.
   The file name becomes the URL: `/blog/my-post/`.
2. Fill in the frontmatter:

   | Field      | Required | Notes                                                          |
   | ---------- | -------- | -------------------------------------------------------------- |
   | `title`    | yes      |                                                                |
   | `excerpt`  | yes      | Shown on cards and in link previews                            |
   | `date`     | yes      | `2026-12-01`                                                   |
   | `topic`    | yes      | `Developer tools`, `Design & frontend` or `AI engineering`     |
   | `featured` | no       | `true` puts the newest featured post in the big card on /blog  |
   | `draft`    | no       | `true` shows it only in `npm run dev`                          |
   | `cover`    | no       | Path to an image in `public/`, e.g. `/images/blog/my-post.jpg` |

3. Write the post in Markdown below the frontmatter.
4. Commit and push. Your host rebuilds the site automatically.

A typo in a topic or a missing field fails the build with a clear message, so broken posts never go live.

`src/content/blog/jest-to-vitest.md` is a draft outline built from facts in your CV. Fill in the bracketed parts and set `draft: false` to publish it.

## Edit the portfolio

All portfolio facts (stats, Microsoft results, design work, experience, services, toolbox, contact links) live in **`src/data/site.ts`**. Edit them there; the pages update automatically.

- **Portrait:** add your photo as `public/images/portrait.jpg` (4:5, at least 1200 × 1500 px), then set `portrait: '/images/portrait.jpg'` in `src/data/site.ts`.
- **Domain:** `site` in `astro.config.mjs` is set to `https://iamcee.com`.
- **Newsletter:** the blog shows a coming-soon message instead of an inactive signup form. No email addresses are collected.

External web anchors use `target="_blank"` and `rel="noopener noreferrer"`.
Internal page, section and email links keep their existing behavior.

The portfolio hero's Request CV button opens an email draft to `site.email`
with a prefilled CV request subject and placeholders for the opportunity,
company and sender's name. It works without JavaScript.

## Content hub

The Videos & posts navigation link opens `/content/`. Channel links live in
`src/data/site.ts`, and the three series are defined in `src/data/content.ts`.
The trailer and video cards are marked coming soon until videos are ready;
they do not simulate playback. Recent posts automatically show the three newest
published blog posts, excluding drafts in production.

The portfolio groups Blog, Videos & posts, and The Lab in one navigation
disclosure. It opens a native popover on desktop and expands inline inside the
mobile menu. Without JavaScript or native popover support, the links remain
available as an ordinary list.

The Blog index and posts use the same secondary navigation as Content and
The Lab: Portfolio, Blog, Videos & posts, and The Lab.

## The Lab

`/lab/` collects design experiments and small app builds, with All, Web design
and App filters. Coming-soon cards are defined in `src/data/lab.ts`; they do
not advertise working demos or repositories before those are ready. Without
JavaScript, all cards remain readable and inactive filters are hidden.

The portfolio's Follow along section links to the content hub, social channels
and The Lab. Shared GitHub, YouTube, X and LinkedIn logos render as inline SVGs
without client-side scripts or third-party icon requests, including in footers.
The RareDraw project link uses a decorative external-site icon.

## Project structure

```
src/
  content/blog/        Markdown posts (files starting with _ are ignored)
  content.config.ts    Post schema (frontmatter fields and validation)
  data/site.ts         All portfolio content
  styles/global.css    Brand tokens: colors, fonts, buttons, cards
  components/          LogoMark, Nav, Footer, PostCard
  layouts/             BaseLayout (head, fonts, meta)
  lib/posts.ts         Post helpers: sorting, dates, reading time
  pages/
    index.astro        Portfolio
    content.astro      Content hub with channels, series and recent posts
    lab.astro          Filterable design experiments and small app builds
    blog/index.astro   Blog list with topic filters
    blog/[...slug].astro  Single post page
public/                Favicon and images, served as-is
```

## Brand

| Token        | Hex       | Use                                                                     |
| ------------ | --------- | ----------------------------------------------------------------------- |
| Ink          | `#0E1116` | Dark backgrounds, text                                                  |
| Paper        | `#F5F3EE` | Light background                                                        |
| Signal amber | `#E9A23B` | The dot, one highlight or call to action per view. Never text on Paper. |
| Slate        | `#5B6270` | Secondary text                                                          |
| Mist         | `#D5D2CA` | Borders, dividers                                                       |

Fonts: Space Grotesk (headings), Inter (body), JetBrains Mono (labels and code).

## Deploy

This repository's `vercel.json` selects Astro, builds with `npm run build`, and
publishes `dist/` with trailing-slash URLs. The GitHub Actions workflow validates
types, formatting, the production build and browser behavior; it does not deploy.
Automatic GitHub Pages/Jekyll publishing is disabled. Vercel is the production
host; there is no GitHub Pages deployment workflow in this repository.
The previous React Router pages, content, assets and redirects are not retained.

Push the repo to GitHub, then import it into any of these (all auto-detect Astro, build with `npm run build`, publish `dist/`):

- **Vercel** or **Netlify**: import the repo, accept the defaults.
- **Cloudflare Pages**: framework preset "Astro".
- **GitHub Pages**: use the official `withastro/action` GitHub Action.

Every push to `main` rebuilds the site, so publishing a post is just `git push`.
