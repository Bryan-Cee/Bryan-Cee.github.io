import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { pageMetadata } from '../lib/seo'
import { SITE } from '../data/site'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'About',
    'Brian Cheruiyot, also known as Bryce Cee, is a software engineer at Microsoft in Nairobi, working across developer platforms and frontend products.',
    '/about/',
  )
}

export default function About(): ReactElement {
  return (
    <div className="shell">
      <header className="page-intro">
        <h1>{SITE.fullName}</h1>
        <p>
          I also go by {SITE.name}. I build interfaces for people and tools for
          engineers.
        </p>
      </header>
      <div className="about-layout">
        <aside className="about-portrait">
          <img
            src="/static/images/bryce-portrait.webp"
            alt="Brian Cheruiyot, also known as Bryce Cee"
            width="899"
            height="1200"
          />
          <p>
            {SITE.fullName}
            <br />
            Software Engineer II at Microsoft
            <br />
            Nairobi, Kenya
          </p>
        </aside>
        <div className="prose">
          <h2>Frontend roots, platform perspective</h2>
          <p>
            I started in product engineering, building web applications across
            teams in Kenya, South Africa, and Europe. My work includes OfColor's
            new-user onboarding and an offline-first, multi-tenant education PWA
            for teachers and caregivers.
          </p>
          <p>
            For that PWA, I owned frontend flows for attendance, class planning,
            and student performance and progress across age groups. I extended
            themed tenant variants and managed offline client state with Redux
            Toolkit, including a user-facing upload control and real-time
            synchronization while online.
          </p>
          <p>
            I joined Microsoft in 2021 and became a Software Engineer II in
            April 2024. My developer-platform work includes CI reliability,
            build tooling, test migrations, and AI-assisted engineering
            workflows in a large JavaScript monorepo.
          </p>
          <h2>Two connected interests</h2>
          <p>
            I led a Jest-to-Vitest pilot, moved post-build work into a
            dependency-aware graph, and owned an AI-assisted semver feature from
            design through implementation, testing, and validation. I also
            reduced a developer MCP server's tool surface and created a reusable
            dependency-remediation workflow that I shared at an internal
            engineering workshop.
          </p>
          <p>
            Outside Microsoft, I build independent products. RareDraw is a
            card-game platform I own and build personally. Finexapp, DevKit, and
            Travel FX explore other practical problems, from personal finance to
            small developer tasks and offline currency conversion.
          </p>
          <p>
            My public ts-semver-detector project is a separate, work-in-progress
            static-analysis experiment. It helped me learn to use AI when
            developing larger codebases; it was not the production
            implementation of the Microsoft semver feature.
          </p>
          <h2>Clear boundaries, useful evidence</h2>
          <p>
            I also write about agent tooling and evaluation. I value
            explanations that make a technical decision inspectable: what the
            system needs to do, where responsibility belongs, and how to check
            the result.
          </p>
          <p>
            Microsoft work is described through reviewed summaries and approved
            aggregate outcomes. Internal artifacts stay private. Public projects
            link to their available implementations, and work in progress is
            labeled as such.
          </p>
          <div className="actions">
            <Link className="button" to="/projects/">
              Explore my work
            </Link>
            <Link className="button button-secondary" to="/resume/">
              View résumé
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
