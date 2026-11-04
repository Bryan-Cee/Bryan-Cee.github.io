# iamcee.com Codebase Guide

## The 30-Second Pitch

This is a React portfolio and Markdown/MDX blog built with Vite and React Router.
It generates static pages for Vercel; there is no production application server.

For development, keep the source, dependencies, and configuration. For deployment,
the final website files are in `build/client/`.

## The Analogy

Think of the project as a small publishing desk:

- **`src/data/`, `RESUME.md`, and `src/content/blog/`** are the manuscripts.
- **`src/routes/`, `src/components/`, and `src/styles/`** are the page layouts and typesetting.
- **`src/routes.ts`** is the list of pages to produce.
- **Vite and React Router** are the printing press.
- **`scripts/generate-feeds.ts`** produces the catalog: RSS, sitemap, and the final 404 document.
- **`public/`** holds the original pictures and icons.
- **`build/client/`** is the printed edition.
- **`vercel.json`** supplies the distribution rules.

The manuscripts and press configuration are source. The printed edition can be
generated again; it is not where you edit the website.

## Architecture Overview

```mermaid
flowchart TD
    content["src/data + RESUME.md + src/content/blog"]
    pages["src/routes + src/components + src/styles"]
    shell["src/root.tsx + src/entry.server.tsx"]
    routes["src/routes.ts"]
    press["vite.config.ts + react-router.config.ts"]
    feeds["scripts/generate-feeds.ts"]
    assets["public/"]
    output["build/client/"]
    host["vercel.json + Vercel"]
    content --> pages
    pages --> shell
    shell --> press
    routes --> press
    press --> feeds
    press --> output
    content --> feeds
    feeds --> output
    assets --> output
    output --> host
```

## Tech Stack

| Layer   | Technology                   | Why                                                              |
| ------- | ---------------------------- | ---------------------------------------------------------------- |
| UI      | React and TypeScript         | Typed page components and shared UI                              |
| Build   | Vite                         | Processes modules, styles, assets, and development updates       |
| Routing | React Router                 | Declares routes and prerenders public pages                      |
| Content | Markdown/MDX and gray-matter | CV, articles, and validated article metadata                     |
| Styling | CSS and self-hosted fonts    | Shared design and CV print layout                                |
| Testing | Vitest, Playwright, axe      | Publishing rules, navigation, printing, and accessibility checks |
| Hosting | Vercel static output         | Serves `build/client/` with configured redirects and headers     |

## Module Map

| Directory / Package | Purpose                                              | Key Files                                                           |
| ------------------- | ---------------------------------------------------- | ------------------------------------------------------------------- |
| `src/`              | App shell, route declarations, and rendering entry   | `root.tsx`, `entry.server.tsx`, `routes.ts`, `env.d.ts`             |
| `src/routes/`       | The actual page components                           | `home.tsx`, `about.tsx`, `resume.tsx`, `project.tsx`, `article.tsx` |
| `src/components/`   | Shared page elements and link behavior               | `SiteHeader.tsx`, `SiteFooter.tsx`, `WebsiteLink.tsx`               |
| `src/data/`         | Portfolio content and site configuration             | `site.ts`, `projects.ts`                                            |
| `src/content/blog/` | Article source files                                 | Published and draft `.md` / `.mdx` files                            |
| `src/lib/`          | Metadata validation, content loading, dates, and SEO | `post-metadata.ts`, `posts.server.ts`, `seo.ts`                     |
| `src/styles/`       | Global, page, reading, and print styles              | `global.css`, `pages.css`, `reading.css`                            |
| `public/`           | Files copied into the deployed output                | `images/`, `social-card.png`, `robots.txt`, used favicons           |
| `scripts/`          | Post-build publishing files                          | `generate-feeds.ts`                                                 |
| `tests/`            | Browser and deployment-routing tests                 | `site.spec.ts`, `hosting.spec.ts`                                   |
| `docs/`             | Research and future article plans                    | `recruiter-website-research.md`, `article-recommendations.md`       |

### Files to keep for the current app and build

- **`package.json` and `package-lock.json`:** commands and dependency versions. The current install command, `npm ci --include=dev`, requires the lockfile.
- **`vite.config.ts`:** enables React Router and Markdown/MDX compilation.
- **`react-router.config.ts`:** selects the app directory, disables a production SSR server, and selects prerendered paths.
- **`tsconfig.json` and `src/env.d.ts`:** TypeScript settings and Markdown module declarations.
- **`src/root.tsx`, `src/entry.server.tsx`, and `src/routes.ts`:** the app shell, HTML renderer, and route map.
- **The used files in `src/routes/`, `src/components/`, `src/data/`, `src/lib/`, and `src/styles/`:** page code, content, validation, metadata, and presentation.
- **`RESUME.md`:** application content, not optional documentation. The CV page imports it directly.
- **`src/content/blog/`:** the build reads this directory to discover articles. Keep the directory even if there are no published posts.
- **`public/`:** retain the referenced screenshots, portrait, social image, icons, and crawler configuration.
- **`scripts/generate-feeds.ts`:** the build invokes this to write RSS, sitemap, and the root 404 document.
- **`vercel.json` and `.vercelignore`:** deployment configuration and upload exclusions. They are needed for the intended Vercel workflow, not for rendering a React component.
- **`node_modules/`:** installed dependencies are required while running local commands. They are generated, not committed source.

### Keep for development, quality, and repository management

These are not required by a visitor's browser, but removing them would discard
checks, documentation, or repository behavior:

- `eslint.config.js`, `prettier.config.mjs`, `.prettierignore`
- `vitest.config.ts`, `playwright.config.ts`, `tests/`, and `src/**/*.test.ts`
- `.github/workflows/ci.yml`
- `.npmrc` and `.nvmrc`
- `.gitignore`, `.gitattributes`, and `.git/`
- `LICENSE`, `README.md`, `docs/`, and this guide

`.gitattributes` controls line endings and Git diff treatment. `.npmrc` keeps
registry-specific download URLs out of the lockfile. Neither is unused merely
because it is not imported by the UI. Keep `LICENSE` for the project's licensing
information and `.git/` for repository history and state.

### Generated folders: recreate rather than edit

Sizes below are a local snapshot, not fixed project requirements.

| Path             | Observed size | Purpose and recovery                                                                 |
| ---------------- | ------------- | ------------------------------------------------------------------------------------ |
| `node_modules/`  | 201M          | Restore with `npm ci --include=dev`. Do not remove while the dev server is using it. |
| `build/`         | 1.9M          | Restore with `npm run build`. `npm run preview` needs its `client/` output.          |
| `.react-router/` | 52K           | Generated route types; regenerate with `npm run check` or development startup.       |
| `test-results/`  | 4K            | Test output; recreated when browser tests run.                                       |

There is currently no root `dist/` or `.vercel/` directory. A future `.vercel/`
directory would hold local project-link metadata, not app source. Removing it
would lose that local link; use explicit project/scope flags or link the CLI to
the correct existing project again when needed. It would not delete the cloud
project.

### Removed migration leftovers

The following paths were removed during repository cleanup. They are not inputs
to the current npm-based React/Vite build.

| Removed path     | Reason                                                              |
| ---------------- | ------------------------------------------------------------------- |
| `.yarn/`         | Old Yarn cache and install state, approximately 137M before removal |
| `.astro/`        | Generated types and content modules from the Astro version          |
| `.contentlayer/` | Generated models from the earlier Next.js/Contentlayer version      |
| `src/layouts/`   | Empty directory; the current shell is in `src/root.tsx`             |
| `src/pages/`     | Empty old hierarchy; pages now live in `src/routes/`                |
| `src/utils/`     | Empty directory; helpers now live in `src/lib/`                     |

The ignore rules retain these generated-path exclusions so checking out an older
version does not accidentally add its caches to Git.

### Other removed files

- **`.vscode/settings.json`:** unused VS Code preferences; the current workflow uses Zed.
- **`.env.example`:** contained only comments; no environment variables are required.
- **`public/og-card.png`:** unreferenced old social image; the app uses `public/social-card.png`.
- **`public/static/favicons/safari-pinned-tab.svg`:** unreferenced icon; the app retains its used ICO and Apple touch icon.

The retired asset URLs are no longer part of this deployment. The cleanup does
not remove active images, test tooling, documentation, Git metadata, or licensing.

## Data Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Content as RESUME.md / src/data / blog
    participant Vite as Vite dev server
    participant Browser
    participant Vercel
    participant Build as React Router build
    participant Feeds as generate-feeds.ts
    participant Output as build/client/
    Dev->>Content: Edit source content
    Dev->>Vite: npm run dev
    Vite->>Browser: Render the app and send development updates
    Note over Content,Vite: Restart dev after changing the article route list
    Dev->>Vercel: Approved source deployment
    Vercel->>Build: Install dependencies and run npm run build
    Build->>Content: Validate metadata and select published posts
    Build->>Output: Write prerendered HTML and browser assets
    Build->>Feeds: Run the post-build script
    Feeds->>Output: Write RSS, sitemap, and 404.html
    Output-->>Vercel: Static deployment files
    Vercel->>Browser: Serve pages, assets, and configured redirects
    Note over Vercel,Output: build/server is not the deployed application
```

## Core Concepts

### Source and output are different

**What it is**: Edit `src/`, content, or configuration. Do not edit the generated
website in `build/client/`; the next build replaces it.

**Analogy**: Correct the manuscript, not an already printed copy.

**Where to find it**: `package.json`, `react-router.config.ts`.

### Markdown can be application source

**What it is**: `RESUME.md` is directly imported by the CV page. Blog source is
read to generate routes. The research documents in `docs/` are not blog posts.

**Analogy**: Some documents are manuscripts for publication; others are desk notes.

**Where to find it**: `src/routes/resume.tsx`, `src/routes.ts`, `src/content/blog/`.

### No production backend does not mean server files are unused

**What it is**: `entry.server.tsx` renders HTML during development and
prerendering. `posts.server.ts` reads content on the Node side. The final deployed
site is static, but those source files still participate in producing it.

**Analogy**: The printing press is needed even though readers receive paper.

**Where to find it**: `src/entry.server.tsx`, `src/lib/posts.server.ts`.

### Publishing is an explicit filter

**What it is**: Validated metadata determines which posts are public. Drafts and
future-dated posts are excluded; an invalid date or duplicate slug stops the build.

**Analogy**: The publication desk decides which manuscripts enter the edition.

**Where to find it**: `src/lib/post-metadata.ts`, `src/routes.ts`.

## Exploration Tasks

1. **Find the workflow**: Run `npm pkg get scripts`. Observe the development, build, type-generation, test, and formatting commands.
2. **Trace the CV input**: Run `rg -n 'RESUME.md' src/routes/resume.tsx`. Observe that the Markdown file is a direct page dependency.
3. **Generate route types**: Run `npm run check`. Observe `.react-router/types/` being generated while TypeScript validates the app.
4. **Inspect an edition**: Run `npm run build`, then inspect `build/client/`. Observe route directories, browser assets, `rss.xml`, `sitemap.xml`, and `404.html`.
5. **See the guardrails**: Run `npm test`. Observe tests for publication rules and external-link behavior, rather than tests for the generated legacy caches.

## Key Commands

Use Node.js 22.22 or later within Node 22. The current app needs no environment
variables.

| Command                                                        | What it does                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------ |
| `npm ci --include=dev`                                         | Install the locked build and development dependencies        |
| `npm run dev`                                                  | Run the development app with source updates                  |
| `npm run build`                                                | Generate static HTML, assets, feeds, sitemap, and 404 output |
| `npm run preview`                                              | Serve the built `build/client/` directory on port 4173       |
| `npx react-router typegen`                                     | Generate route types without doing the full type check       |
| `npm run check`                                                | Generate route types and run strict TypeScript validation    |
| `npm test`                                                     | Run unit tests                                               |
| `npm run test:e2e`                                             | Run local browser tests; Vercel-only checks are skipped      |
| `PREVIEW_URL=https://your-preview.vercel.app npm run test:e2e` | Run browser and hosting checks against an approved preview   |
| `npm run lint`                                                 | Run ESLint                                                   |
| `npm run format:check`                                         | Check formatting                                             |
| `npm run format`                                               | Format project files; review existing edits first            |

There is no custom component, package, or article scaffolding command. Create
those files manually; the article template and publication rules are in
`README.md`. Route-type generation is the existing generated-code workflow.

## Where to Go Next

- **Routes and page structure**: `src/routes.ts` and `src/root.tsx`.
- **Portfolio and screenshots**: `src/data/projects.ts` and `public/images/`.
- **CV and article authoring**: `RESUME.md`, `src/content/blog/`, and `README.md`.
- **Deployment behavior**: `vercel.json` and `.vercelignore`.

## Knowledge Check

Test yourself: answers are hidden below.

1. Why can removing `RESUME.md` break the build, while removing a research note does not?
2. Why should `src/entry.server.tsx` stay when production has no application server?
3. What needs restoring after removing `node_modules/` or `build/`?
4. Why is the empty `src/pages/` hierarchy not the current route system?
5. What must be true before a blog source file becomes a public article?

<details>
<summary>Answers</summary>

1. The CV page imports `RESUME.md`; the research notes are not imported into the app.
2. It controls HTML rendering during development and static generation.
3. Dependencies need `npm ci --include=dev`; built output needs `npm run build`. Removing dependencies while the dev server runs can break it.
4. `src/routes.ts` explicitly maps page components from `src/routes/` and selected blog files.
5. Its metadata must be valid, it must not be a draft, its date must not be in the future, and the app must be rebuilt to publish it.

</details>
