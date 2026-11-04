import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'About',
    'Bryce Cee is a software engineer at Microsoft in Nairobi, working across developer platforms and frontend products.',
    '/about/',
  )
}

export default function About(): ReactElement {
  return (
    <div className="shell">
      <header className="page-intro">
        <h1>The product and the path to building it.</h1>
        <p>I care about both.</p>
      </header>
      <div className="about-layout">
        <aside className="about-portrait">
          <img
            src="/static/images/bryce-portrait.webp"
            alt="Bryce Cee"
            width="899"
            height="1200"
          />
          <p>
            Bryce Cee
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
            teams in Kenya, South Africa, and Europe. That experience still
            shapes how I approach software: an interface needs to make sense to
            the person using it.
          </p>
          <p>
            I joined Microsoft in 2021. My developer-platform work includes
            build tooling, test workflows, and engineering systems in a large
            JavaScript monorepo. The experience behind an interface matters too,
            especially for the engineers changing it.
          </p>
          <h2>Two connected interests</h2>
          <p>
            My selected work includes making independent build checks run in
            parallel and piloting a Jest-to-Vitest migration with compatibility
            checks before broader adoption.
          </p>
          <p>
            Outside Microsoft, I build independent products. RareDraw is a
            card-game platform I own and build personally. Finexapp, DevKit, and
            Travel FX explore other practical problems, from personal finance to
            small developer tasks and offline currency conversion.
          </p>
          <h2>Clear boundaries, useful evidence</h2>
          <p>
            I also write about agent tooling and evaluation. I value
            explanations that make a technical decision inspectable: what the
            system needs to do, where responsibility belongs, and how to check
            the result.
          </p>
          <p>
            This site keeps Microsoft work at an approved, high level. Public
            projects link to their available implementations, and work in
            progress is labeled as such.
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
