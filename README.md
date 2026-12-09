[![Bryce Cee brand logo](public/social-card.svg)](https://iamcee.com)

# Bryce Cee

**Tech. Life. Learning.**

I'm Bryce, a software engineer based in Nairobi, Kenya. I share what I'm building, what I'm learning, and life beyond the screen.

I've been building software since November 2018, from frontend experiences to developer tools. At Microsoft, I work on tooling and CI/CD for a monorepo of **4,000+ packages** and **1,500+ builds a day**. That's part of my background, not the limit of what I want to explore.

[Blog & videos](https://iamcee.com/blog/) · [Explore my work](https://iamcee.com/#work) · [Get in touch](mailto:hi@iamcee.com)

## My engineering background

- **Developer tools:** Faster builds, reliable CI/CD, monorepo tooling, test migrations and package publishing that work at scale.
- **Design & frontend:** From Figma to production, with thoughtful design systems, accessible React and Next.js interfaces, and attention to performance.
- **AI engineering:** Coding agents, MCP servers, agent evaluations, and prompt and context engineering grounded in real workflows.

## A few results

- Saved **~200 engineering hours a quarter** by replacing a manual build-gating classification step with an AI-assisted workflow, validated against human reviewers with a low-confidence fallback.
- Led a **Jest-to-Vitest migration** with a 15-package pilot, making tests **~4× faster** and helping cut P90 pull-request pipelines by **20 minutes**.
- Rebuilt package publishing, ending recurring npm publishing failures and making the versioning stage **~17× faster**.

Beyond developer tooling, my design and frontend work includes **RareDraw**, a cards game web app; **Compass**, a recruitment product; and **OfColor**, a financial-wellness platform.

[See selected work and experience](https://iamcee.com/#work)

## Work with me

I'm open to select freelance projects: shaping an interface from idea to production, speeding up a slow engineering workflow, or bringing AI into the way your team builds.

**[Let's talk](mailto:hi@iamcee.com)** · [Connect on LinkedIn](https://www.linkedin.com/in/bryan-cee)

## Follow along

Tech walkthroughs, projects, lessons from work, personal growth and everyday life. Sometimes code, sometimes a conversation.

[Blog & videos](https://iamcee.com/blog/) · [The Lab](https://iamcee.com/lab/)

[GitHub](https://github.com/Bryan-Cee) · [YouTube](https://www.youtube.com/@bryce_cee) · [X](https://x.com/cee_bryce) · [LinkedIn](https://www.linkedin.com/in/bryan-cee)

## Publishing an article and video together

The blog shows one entry per publication, with Read, Watch, or both. Add video
metadata and a self-hosted thumbnail in `src/data/content.ts`. To pair an article
with that video, set its optional `videoId` front matter to the matching YouTube ID.
Pair only matching content, not articles and videos that merely share a topic.
Each video can be paired with one article; unknown or duplicate pairings fail the
build.

Articles without a `videoId` and videos without an article remain independent.
Draft articles are visible in development only; a public video paired with a
draft still appears on its own in production. Featured entries come first,
followed by other articles in date order and unpaired videos in data order.
The Lab remains separate, and the previous `/content/` address redirects to
`/blog/`. Existing article URLs do not change.

## Article covers

Put cover assets in `src/assets/blog/` and set `cover` to a path relative to the
article, such as `../../assets/blog/my-cover.webp`. Use a 16:9 composition.
Astro supplies intrinsic dimensions and responsive raster sizes for cards and
article headers. SVG covers remain vectors. Optional `coverAlt` describes the
article cover, and `coverCredit` appears beneath it.

The Hello World cover is
[Kelly Sikkema's notebook and coffee photograph](https://unsplash.com/photos/notebook-and-coffee-on-a-wooden-table-S2frPlgkA5M),
used under the [Unsplash License](https://unsplash.com/license), cropped and
converted to WebP. The EXPLAIN ANALYZE cover is an original SVG query-inspector
illustration using the article's sample SQL, row counts and execution time.
It is not a screenshot or a new benchmark.

## Company logos

The full-width homepage logo carousel uses the companies from the experience
timeline in `src/data/site.ts`. Its five logos are self-hosted in
`public/images/companies/`; each entry's `logo.source` records the official
company asset URL. The Techno Brain image is resized for this strip. Transparent
CSS masks render each logo in the theme's muted grey, without tiles or backgrounds.
SwingDev uses the full logo from its official homepage, rather than the wordmark alone.
Hover reveals the brand artwork. White SVG lettering follows the theme's text
color so it remains visible on both light and dark backgrounds.

Hovering, keyboard focus and the pause control stop the animation. Touch and
reduced-motion users get a natively scrollable row. Logos have no buttons or
tooltips; roles and work summaries remain in the Experience section.

## Experience years

`experienceStartYear` and `experienceStartMonth` in `src/data/site.ts` define
November 2018. Months are numbered 1-12. `ExperienceYears.astro` renders an
evergreen "since November 2018" fallback. The base layout counts completed
calendar months in UTC, then rounds down to whole years. The count increases
each November, not each January; no start day is assumed.

The count updates on page visits, page restoration and when a tab becomes
visible, without requiring a new build.

Use `<ExperienceYears />` in Astro templates, with `prefix="for "` where needed.
Markdown can use `<span data-experience-years data-experience-prefix="for ">since November 2018</span>`.
Keep static documents such as this README in the evergreen "since November 2018" form.
