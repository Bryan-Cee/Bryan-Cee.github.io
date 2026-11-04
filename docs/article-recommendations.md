# Article recommendations

These are proposed articles, not published work. They are intentionally absent
from the website's article list, RSS, and sitemap.

## Write these first

### Designing a pass-the-phone game for the people in the room

Use RareDraw to explain the interaction model: how a group shares one device,
how players know whose turn it is, and how information is revealed. Show actual
interface states and explain your decisions, not invented engagement results.
The project is still in development.

Evidence: [RareDraw](https://raredraw.com), the public interface, and your
confirmation that you own and build the whole project. Implementation details
and user-research findings still need your input.

### Offline currency conversion without pretending cached data is current

Use Travel FX to discuss source dates versus fetch time, reciprocal custom rates,
precision, persistence, and recovery after a failed refresh. This is a strong
engineering story because the public source and tests provide inspectable
examples. Do not equate an APK release or passing CI with adoption.

Evidence: [Travel FX source and documentation](https://github.com/Bryan-Cee/travel-fx)
and [published release](https://github.com/Bryan-Cee/travel-fx/releases/tag/v1.2.1).

### Browser-based developer tools: drawing the boundary around user input

Use DevKit to discuss local processing, tool navigation, retained input, and
sandboxed previews. Distinguish processing locally from a blanket claim that
nothing ever reaches a network; fonts, dependencies, storage, and previews need
separate examination. Show representative source and interface examples.

Evidence: [DevKit](https://github.com/Bryan-Cee/devkit) and its
[public application](https://devkit-box.vercel.app/). A comprehensive privacy or
security claim would require a separate review.

## Follow with these

### A React and Vite blog that stays readable without JavaScript

Explain the tradeoff between a client-rendered app and prerendered route modules.
Use this website's tests to demonstrate full article HTML, per-page metadata,
stable URLs, unpublished-content exclusion, and printable résumé output.
Distinguish local test results from production performance.

Evidence: this implementation;
[React Router prerendering](https://reactrouter.com/how-to/pre-rendering);
[Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

### Measuring build and test improvements without inventing time savings

Use synthetic or already-public examples to explain critical-path time versus
total work, matched baselines, repeated measurements, percentiles, and preserved
test coverage. Do not copy Microsoft measurements, internal topology, or incident
details. This is a transferable-method article, not an unapproved Microsoft case study.

Evidence: the approved high-level build/test work statements establish topic
relevance, not authorization for new implementation details or metrics.

### What TypeScript API compatibility checks can and cannot tell you

Use the public semantic-version analyzer to discuss optional properties, function
signatures, and the difference between type changes and behavioral compatibility.
Include known coverage limits rather than positioning the library as a complete
compatibility oracle or claiming enterprise adoption.

Evidence: [ts-semver-analyzer](https://github.com/Bryan-Cee/ts-semver-analyzer),
whose documentation explicitly describes active development and test-coverage gaps.

## Why these help the site's purpose

Each article can show a problem, your contribution, an engineering decision,
evidence, and limits. That structure follows the hiring-side concern that prior
work often leaves personal ownership unclear:
[Holloway, prior-work assessment](https://www.holloway.com/g/technical-recruiting-hiring/sections/prior-work-assessment).
There is no verified prediction that these topics will increase interview rates.
