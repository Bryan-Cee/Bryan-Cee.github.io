# From video script to article

Use `/video-to-article` in Copilot CLI from this repository. The skill proposes
an outline and opening sample before it writes a full draft. You review the
voice, edit the article, and publish manually.

This is an interactive writing workflow, not an unattended generator. It uses
your existing Copilot session. It needs no new AI credentials or dependencies.

## Start

Pass a Markdown script, a Remotion project directory, or a video-studio episode:

```text
/video-to-article "../video-studio/videos/my-episode/script.md"
/video-to-article "/path/to/Remotion Project"
/video-to-article "../video-studio/videos/my-episode/scenes.json"
```

These are Copilot chat commands, not shell commands. Quote paths that contain
spaces. The source must be available on the machine running the session.
The source project stays unchanged. No video render or export is required.

The skill lives in
[`.github/skills/video-to-article/SKILL.md`](../.github/skills/video-to-article/SKILL.md).
It is explicitly invoked, not automatically selected for unrelated work.
Use `/skills` to inspect or reload skills if the command is not yet listed.
In an editor that supports repository skills, use the same skill instructions.
Command discovery can differ between editors.

## Review the outline and voice

The skill identifies the primary source and proposes the article's audience,
angle, site topic, outline, and short opening. It asks about unresolved choices.
If script versions conflict, select the version the article should follow.

The [voice guide](../.github/skills/video-to-article/references/voice-guide.md)
is provisional. Explain which wording does not sound like you. Do not approve
the opening until its voice and meaning feel right.

Approve both the outline and sample explicitly before requesting the full
draft. Approval of the workflow or its implementation PR is not article approval.
Revisions to the sample do not authorize a full draft.

## Draft and revise

After approval, the skill creates:

| Path                             | Purpose                                                 |
| -------------------------------- | ------------------------------------------------------- |
| `src/content/blog/<slug>.md`     | Editable article with explicit `draft: true`            |
| `.article-work/<slug>/brief.md`  | Source fingerprints, outline, sample, and decisions     |
| `.article-work/<slug>/review.md` | Factual questions, source mapping, feedback, and checks |

The article uses the site's existing
[template](../src/content/blog/_template.md) and
[content schema](../src/content.config.ts). It is independent of generated
video exports. Editing it does not change the video script or narration.

The skill flags unsupported claims rather than inventing examples or results.
Source research links do not count as independently verified facts. Resolve
version-specific claims and any proposed corrections during review.

Edit the Markdown directly, or request a revision:

```text
/video-to-article Resume my-episode. Shorten the introduction and preserve my edits.
```

The skill reads existing notes and the current article before continuing.
If the sources or outline changed materially, it requests approval again.
It treats an explicit resume request as permission to revise the selected draft.
Otherwise, it asks before using an existing article or brief. It does not
silently replace a draft or edit an already published post.

Review notes are Git-ignored, not encrypted. Keep them out of commits, `public/`,
and shared attachments. They stay on this machine unless you deliberately
transfer them. A session on another machine needs the notes and source files
to resume the same decisions.

## Preview locally

```bash
npm run dev
```

Open the development server's `/blog/<slug>/` route. The page shows a DRAFT badge.
Production builds exclude drafts from article routes, listings, and related posts.
`npm run preview` serves that production build, so it will not show the draft.

For content checks, use the existing commands:

```bash
npm run check
npm run format:check
npm run build
```

Fix formatting in the edited files if needed. Do not format unrelated work.
The existing production browser coverage runs with:

```bash
npm run test:e2e -- tests/astro.spec.ts tests/content.spec.ts
```

Those tests check the site's existing draft behavior. They do not prove that
an article is accurate or that its voice matches yours.

## Publish manually

The skill stops before publication, even after you approve the final prose.

1. Resolve factual questions and placeholders. Approve the final voice and text.
2. Check title, excerpt, topic, date, code, links, and any supplied images.
3. Change `draft: true` to `draft: false` yourself. Set the publication date.
4. Run the existing checks. Inspect the built site with `npm run preview`.
5. Commit and deploy through your existing workflow when you choose.

The date does not schedule publication. A non-draft article appears on the next
production build, even if its date is in the future.

The skill does not commit, push, deploy, schedule, or publish. These are agent
instructions, not an access-control system. Existing repository access and
deployment settings remain unchanged.

**A draft is not private if you commit it to a public repository.** The flag only
excludes its generated pages. Assets in `public/` can deploy even when the
article is a draft. The workflow does not copy or render assets automatically.
