# Research: How a Personal Site Helps Recruiters/Hiring Managers Assess Fit

> Research snapshot collected for this redesign. The implemented site uses React
> Router prerendering with React and Vite; see the [project README](../README.md)
> for the current implementation. The alternatives below document the research,
> not additional dependencies selected for the site.

**Scope note:** This report covers public-source research only (no WorkIQ, no private employer data, no session history). It is input for the personal-site redesign on Vercel. "Observed evidence" means what a cited primary source states. "Recommendation" means synthesis or judgment, explicitly labeled and never presented as proven.

---

## 1. Summary of findings

- **This research did not find reliable, methodologically strong public data establishing how often recruiters/hiring managers visit a software engineer's personal website, or a conversion rate from it.** The closest things to "survey evidence" found online (e.g., "86% of employers...", "71% say quality influences hiring decisions", "93% of hiring managers...") trace to marketing-style blog posts with no disclosed methodology, sample, or original survey instrument. Those numbers are not used as evidence. Not finding such data is not proof that no such data or effect exists anywhere.
- **The stronger evidence is qualitative employer guidance:** companies and practitioners that publish hiring processes and competency rubrics emphasize demonstrated ownership, written communication, and real work. A personal site/GitHub can provide corroborating evidence, but is not a universal hiring requirement (GitLab, Dropbox, CircleCI, Basecamp/37signals, Holloway Guide; five independent publishers, see §8).
- **The widely cited "6-second resume" statistic traces to TheLadders' eye-tracking study, but this research could only inspect a secondary report.** The primary PDF was not retrievable. Treat the finding as secondary-sourced and unverified at the primary-document level, as well as narrow: résumés, not portfolio sites, and dated 2012/2018 (§2.1).
- **Engineering case studies should make technical judgment and ownership clear.** The recommended structure emphasizes the problem, personal contribution, technical decisions, trade-offs, and defensible outcomes. This is a synthesis from hiring guidance, not a measured formula for website conversions (§3).
- **Vite needs a rendering layer for per-route static HTML.** Vite provides low-level SSR support rather than a complete content-site generator. React Router prerendering is the option selected for this site; the research also considered community SSG tools. Google documents the indexing trade-offs of client-only pages (§4).
- **Privacy claims need a defined scope.** The regulator guidance reviewed here concerns UK cookies and PECR. Avoiding cookies does not automatically remove wider data-protection obligations (§5).

---

## 2. Do recruiters/hiring managers look at personal sites, and what do they look for?

### 2.1 Weak or unverified statistics

Several portfolio-marketing pages present precise-sounding employer percentages without a named, inspectable study. One directly inspected page had no verifiable primary citation and showed programmatic-content signals. These statistics were excluded. The absence of a usable citation is a limit of the evidence, not proof that personal sites have no hiring value.

TheLadders' **Eye-Tracking Study** (original 2012; updated 2018) is widely cited as finding an average initial résumé screen of 6 seconds, later 7.4 seconds. **The primary PDF was not retrievable in this research.** The findings below come from a secondary report, not an independently inspected study:

- Secondary source: HR Daily Advisor, published 2018-11-15 — https://hrdailyadvisor.hci.org/2018/11/15/eye-tracking-recruiters-average-7-4-seconds-reviewing-a-resume/
- Nominal primary source, not verified here — https://www.theladders.com/static/images/basicSite/pdfs/TheLadders-EyeTracking-StudyC2.pdf
- Reported subject: résumé screening, not engineering websites or portfolios.
- Limits: a small sample, a narrow hiring context, old study dates, and no portfolio comparison. The sample size is described inconsistently in secondary accounts and was not checked against the original.
- **Recommendation:** do not use either figure as a validated website attention span. Front-loading role, scope, and evidence is a reasonable design decision, not a result established by this study.

### 2.2 Employer-published hiring and leveling rubrics

**Dropbox Engineering Career Framework**

- Source: https://dropbox.tech/culture/our-updated-engineering-career-framework
- Framework: https://dropbox.github.io/dbx-career-framework/
- Observed evidence: Dropbox states that its framework is used during interviewing and hiring as well as reviews and calibration. The update discusses ownership of code, processes, and operational systems, plus business understanding.
- Relevance: describe work in terms of decisions, ownership, collaboration, and consequences rather than a technology list.
- Date note: the post references the 2022 review and calibration cycle; a precise publication date was not established.

**CircleCI Engineering Competency Matrix**

- Source: https://circleci.com/blog/why-we-re-designed-our-engineering-career-paths-at-circleci/
- Observed evidence: CircleCI says its matrix informs job descriptions and interview processes. Its design goals include consistency, simplicity, and active language describing what an engineer does rather than merely can do.
- Relevance: show actions and evidence instead of capability adjectives.
- Date note: this is historical framework guidance, not a current survey of recruiter website behavior.

### 2.3 Employer-published hiring processes

**GitLab Hiring Handbook**

- Source: https://handbook.gitlab.com/handbook/hiring/
- Companion candidate account, published 2019-03-28: https://about.gitlab.com/blog/what-its-like-to-interview-at-gitlab/
- Observed evidence: the public handbook documents hiring principles and process resources. The candidate account describes written answers, technical discussion, code review, and manager interviews.
- Relevance: written technical explanations and review reasoning are actual hiring signals in this documented process. A case study can provide material for that discussion; this does not prove a website itself changes hiring outcomes.
- The candidate account is historical and should not be treated as a description of every current GitLab interview.

**Basecamp/37signals Hiring Handbook**

- Source: https://basecamp.com/managers/hiring
- Observed evidence: the handbook describes manual application review and discussing preferences for how candidates present their work and other application material.
- Relevance: presentation can matter in a named employer's process, not merely in portfolio-marketing advice.
- Attribution boundary: the separate cover-letter observations in Holloway below are not Basecamp-sourced findings.

### 2.4 Hiring-practitioner guidance on personal sites

**The Holloway Guide to Technical Recruiting and Hiring**

- Personal-site guidance: https://www.holloway.com/g/technical-recruiting-hiring/sections/linkedin-github-and-personal-websites
- Prior-work assessment: https://www.holloway.com/g/technical-recruiting-hiring/sections/prior-work-assessment
- The cited edition is dated 2022-08-24. These are two sections from one publisher and practitioner group, not two independent publishers.
- Observed evidence: the guide says a personal website can be useful for project links and as a demonstration of frontend design or engineering. It also recognizes that many engineers cannot publish substantial work.
- The prior-work section describes portfolio walkthroughs and asynchronous review of public projects. It identifies a practical problem: reviewers can struggle to distinguish the candidate's contribution from collaborative work.
- Relevance: state your role, the team's role, and the work you personally decided or implemented. Do not imply ownership of an entire product because you contributed to it.
- The guide also values specific written communication. This is practitioner guidance, not a quantitative study of website conversion rates.

### 2.5 What the evidence does not establish

This research did not find a reliable source that quantifies recruiter visit rate, conversion uplift, an ideal page count, or the causal effect of a personal-site redesign on interview odds. That gap reflects the limits of this research, not proof that no effect exists.

---

## 3. Case-study structure and confidentiality

### 3.1 Recommended structure

The following is a synthesis from Holloway and the employer frameworks:

1. State the problem and constraints.
2. Identify your contribution separately from the team's work.
3. Explain a technical decision and its trade-offs.
4. Show evidence for the result, including measurement limits.
5. Link to inspectable work when publication is permitted.

Designer portfolios often emphasize visual and process artifacts. That comparison was not independently researched in depth here. For this engineering site, real interfaces can demonstrate frontend craft while the written account explains technical judgment.

### 3.2 Confidentiality is not solved by anonymization

No hiring source reviewed here establishes how an employer's confidentiality agreement should be interpreted. The following are writing recommendations, not legal clearance:

- Describe the type of problem without naming internal systems, customers, or repositories.
- Use only outcomes and implementation details that are authorized for disclosure.
- Distinguish your contribution from shared ownership.
- Do not assume a percentage, rounded figure, or generic system name is automatically safe to publish.

**Anonymization and relative metrics do not, by themselves, clear a confidentiality obligation.** A derived metric can still reveal commercially sensitive information. Employer-related material needs whatever disclosure review the relevant agreement or policy requires.

For this site, only the separately approved high-level Microsoft statements were selected. Raw internal research is not part of this document.

### 3.3 Balancing platform work and frontend development

The reviewed frameworks discuss ownership, decisions, collaboration, and impact across engineering disciplines. They do not establish a specialization-specific portfolio formula.

**Recommendation:** use one engineering identity with two evidence tracks. Platform work can explain build and test workflow decisions; public products can show interface judgment and implementation. The site itself is also a frontend artifact, as Holloway's guidance recognizes.

---

## 4. Technical references for React, Vite, and Vercel

### 4.1 Static generation and prerendering

- Vite deployment documentation: https://vite.dev/guide/static-deploy
- Vite SSR documentation: https://vite.dev/guide/ssr
- Observed evidence: Vite provides low-level SSR APIs and recommends higher-level tools for most applications. It does not provide a complete first-party multi-route content-site generator.
- Community alternative considered: https://github.com/Daydreamer-riri/vite-react-ssg
- That package's documentation points React Router v7 users toward React Router's built-in prerendering. It was considered, not selected as a dependency.
- Selected implementation reference: https://reactrouter.com/how-to/pre-rendering
- React Router documents per-route build-time HTML generation with `ssr: false`, so the resulting site can use static hosting without a production application server.

The final rebuild used the latest Astro baseline. Earlier Next.js comparisons in the investigation informed migration considerations, not the final starting framework.

### 4.2 Client-rendered pages and indexing

- Google Search Central: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Observed evidence: Google documents crawling, rendering, and indexing as separate stages. An app shell requires JavaScript rendering before its main content can be indexed. Google recommends server rendering or prerendering where practical and notes that not all bots run JavaScript.
- A client-only SPA can be indexed by Google, but it introduces rendering dependencies and additional failure modes. This is not a claim that every SPA fails SEO.
- **Selected approach:** complete initial HTML for public pages, with route-specific metadata. Tests check article readability with JavaScript disabled.

### 4.3 Stable URLs and redirects

- Vercel redirects: https://vercel.com/docs/routing/redirects
- Configuration: https://vercel.com/docs/project-configuration/vercel-json
- Observed evidence: Vercel supports configuration redirects independently of frontend framework. It recommends 307 or 308 to preserve request-method semantics.
- The platform's trailing-slash normalization happens before application handling. The implementation uses slash-compatible legacy redirects and tests them on a real preview, not only a local static server.
- These rules preserve the current `/writing/` URLs and provide `/blog/` aliases. They do not restore posts that were already absent from the selected baseline.

### 4.4 Metadata and link previews

- Open Graph specification: https://ogp.me/
- The required Open Graph properties are `og:title`, `og:type`, `og:image`, and `og:url`.
- **Recommendation:** include metadata in the initial HTML, not only after client-side JavaScript runs. Use an absolute canonical URL for each page and a real, reachable social image.
- For this site, the preferred domain is `https://iamcee.com`. Configuring canonical metadata does not assign that domain or change DNS.

### 4.5 Performance

- Google Search Central: https://developers.google.com/search/docs/appearance/core-web-vitals
- The documented good thresholds are LCP at or below 2.5 seconds, INP at or below 200 milliseconds, and CLS at or below 0.1, evaluated at the 75th percentile.
- These are web-quality thresholds, not evidence of hiring conversion uplift.
- Local build timings or browser tests are not production field measurements.

### 4.6 Accessibility

- W3C WAI: https://www.w3.org/WAI/standards-guidelines/wcag/
- WCAG is a versioned accessibility standard with testable success criteria. WCAG 2.2 AA is a useful implementation target.
- Automated checks cover only part of accessibility. Passing axe checks does not certify complete WCAG conformance.
- The site validation includes keyboard access, mobile overflow checks, and automated checks on selected views.

### 4.7 Complementary GitHub evidence

- GitHub profile README documentation: https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme
- GitHub documents how a profile README is displayed. The hiring relevance comes from Holloway's discussion of public work, not from GitHub claiming a hiring outcome.
- **Recommendation:** let the personal site explain the work and link to inspectable repositories. Do not treat activity counts or stars as substitutes for engineering evidence.

---

## 5. Privacy-respecting measurement and consent

- Source reviewed: UK ICO cookie guidance — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/
- The reviewed guidance describes notice and active consent for non-essential cookies, with a narrow exception for essential functionality.
- **Jurisdiction limit:** this research reviewed UK cookie/PECR guidance, not every jurisdiction's data-protection law. Check current applicable guidance before adding analytics.
- Cookie-less or server-side measurement is not automatically consent-free. Logs can still contain personal data, and wider lawful-basis, transparency, retention, and other obligations can apply.
- A contact form's data processing is a separate question from whether it sets cookies. The cookie page does not settle the legal basis for all form processing.
- No analytics vendor or implementation was independently assessed for legal compliance.

**Current approach:** the site uses a direct email link without a contact backend.
After the initial research, the owner requested Umami Cloud pageview tracking
across production and preview hosts. Production builds now include that tracker;
the Vite development server excludes it and browser tests block its requests.
This is a product decision, not a legal-compliance assessment or evidence of
improved hiring conversions. See the README for the implementation details.

---

## 6. Honest empty and draft blog states

Google's JavaScript SEO guidance explains why a successful HTTP response can still be queued for rendering and indexing. An empty blog index is not hidden from search merely because its content is thin.

**Recommendations and implementation boundaries:**

- Show only published articles in the index, RSS, sitemap, and public article routes.
- Keep recommendations and draft ideas separate from published writing.
- Preserve real publication dates rather than presenting old work as new.
- If an empty page should not be indexed, configure that deliberately rather than relying on its emptiness.
- A draft flag is not private storage. Source committed to a public repository can still be read on GitHub.

No hiring source reviewed here specifically evaluated empty blog states. The wording and publishing recommendations are design decisions, not measured hiring findings.

---

## 7. A conversion hypothesis, not a promised result

> A site that states role and focus clearly, shows a small number of work examples with explicit ownership, and provides a usable contact path may help relevant hiring audiences assess fit and start a substantive conversation.

This is a hypothesis. This work did not measure a hiring uplift or find reliable evidence predicting its size.

Keep these signals separate:

1. **Click or submission:** a browser-side action, not proof of delivery.
2. **Delivered message:** requires delivery evidence; a form success response alone may only confirm receipt by a handler, not delivery to an inbox.
3. **Qualified inquiry:** requires judgment about relevance and substance.
4. **Interview or employment outcome:** requires separate confirmation.

Do not report a mailto click as a qualified lead, an interview, or employment. The site does not implement a tracking system for these outcomes.

If measurement is added later, define the event, privacy requirements, and limits before selecting a tool. Aggregate or cookie-less counts do not remove all legal obligations.

---

## 8. Source list

### Five independent hiring publishers

1. GitLab hiring handbook — https://handbook.gitlab.com/handbook/hiring/
2. Dropbox framework explanation — https://dropbox.tech/culture/our-updated-engineering-career-framework
3. CircleCI competency framework — https://circleci.com/blog/why-we-re-designed-our-engineering-career-paths-at-circleci/
4. Basecamp/37signals hiring handbook — https://basecamp.com/managers/hiring
5. Holloway Guide, two sections from one publisher — https://www.holloway.com/g/technical-recruiting-hiring/sections/linkedin-github-and-personal-websites and https://www.holloway.com/g/technical-recruiting-hiring/sections/prior-work-assessment

The research target was six independent hiring sources. Five independent publishers were found; the two Holloway sections do not create a sixth publisher.

### Supporting hiring context

- GitLab candidate account, 2019-03-28 — https://about.gitlab.com/blog/what-its-like-to-interview-at-gitlab/
- TheLadders PDF, not independently verified here — https://www.theladders.com/static/images/basicSite/pdfs/TheLadders-EyeTracking-StudyC2.pdf
- Secondary account of that study, 2018-11-15 — https://hrdailyadvisor.hci.org/2018/11/15/eye-tracking-recruiters-average-7-4-seconds-reviewing-a-resume/
- GitHub profile README — https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme

### Technical and regulator references

- Vite static deployment — https://vite.dev/guide/static-deploy
- Vite SSR — https://vite.dev/guide/ssr
- Community SSG alternative — https://github.com/Daydreamer-riri/vite-react-ssg
- React Router prerendering — https://reactrouter.com/how-to/pre-rendering
- Google JavaScript SEO — https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Google Core Web Vitals — https://developers.google.com/search/docs/appearance/core-web-vitals
- Vercel redirects — https://vercel.com/docs/routing/redirects
- Vercel configuration — https://vercel.com/docs/project-configuration/vercel-json
- Open Graph — https://ogp.me/
- W3C accessibility overview — https://www.w3.org/WAI/standards-guidelines/wcag/
- UK ICO cookie guidance — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/

---

## 9. Remaining uncertainties

- This research did not find validated portfolio visit-rate or conversion-uplift data. Absence of discovered evidence is not evidence that no effect exists.
- Five independent hiring publishers were found, not the six-source research target.
- TheLadders findings are secondary-sourced only here.
- Stack Overflow's Developer Survey did not yield a verified portfolio-specific hiring statistic in this research.
- Designer-portfolio evaluation was not independently researched in depth.
- Confidentiality obligations require the applicable employer's disclosure review; a writing technique cannot grant permission.
- Data-protection requirements outside the reviewed UK cookie guidance were not independently verified.
- The proposed conversion model and site hierarchy are recommendations, not tested hiring outcomes.
