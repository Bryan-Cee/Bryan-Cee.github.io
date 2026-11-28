---
title: 'How we made our tests about 4× faster by moving from Jest to Vitest'
excerpt: 'A 15-package pilot, the adoption pattern it set, and what it took to cut 20 minutes from P90 pull-request pipelines.'
date: 2026-11-28
topic: 'Developer tools'
draft: true
---

<!--
  DRAFT OUTLINE. This post has `draft: true`, so it only appears while you run `npm run dev`.
  The facts below come from your CV; fill in the [bracketed] parts, then set `draft: false` and update the date.
-->

## The problem

[Why test runs were slow, and what that cost the team on every pull request.]

## Why Vitest

[What made Vitest the right choice for this monorepo.]

## Starting with a 15-package pilot

We didn't migrate everything at once. A pilot of 15 packages let us establish the adoption pattern the rest of the repo could follow.

[What the pattern was: config, shared setup, gotchas you hit.]

## Results

- About **4× faster** test execution in migrated packages
- A contribution to a **20-minute reduction** in P90 pull-request pipeline duration

[A chart or before/after numbers would work well here.]

## What I'd do differently

[Lessons for anyone planning the same migration.]
