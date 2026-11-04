import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { ProjectRow } from '../components/ProjectRow'
import { projects } from '../data/projects'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'Selected work',
    'Frontend products, developer utilities, and selected developer-platform contributions by Bryce Cee.',
    '/projects/',
  )
}

export default function Projects(): ReactElement {
  return (
    <div className="shell">
      <header className="page-intro">
        <h1>Products and platforms.</h1>
        <p>
          Independent projects you can explore, alongside concise accounts of my
          developer-platform work.
        </p>
        <div className="section-jumps">
          <a href="#products">Frontend products</a>
          <a href="#platform">Developer platforms</a>
        </div>
      </header>
      <section
        className="work-section"
        id="products"
        aria-labelledby="products-title"
      >
        <h2 id="products-title">Frontend products</h2>
        {projects
          .filter((project) => project.kind === 'product')
          .map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
      </section>
      <section
        className="work-section platform-section"
        id="platform"
        aria-labelledby="platform-title"
      >
        <h2 id="platform-title">Developer platforms</h2>
        <p className="reading-width">
          Independent developer tools and reviewed Microsoft contributions.
          Microsoft summaries use approved descriptions and aggregate outcomes,
          without internal code, links, or project identifiers.
        </p>
        <div className="platform-notes">
          {projects
            .filter((project) => project.kind === 'platform')
            .map((project) => (
              <article key={project.slug}>
                <p className="project-status">{project.status}</p>
                <h3>
                  <Link to={`/projects/${project.slug}/`}>{project.title}</Link>
                </h3>
                <p>{project.summary}</p>
                <Link className="text-link" to={`/projects/${project.slug}/`}>
                  {project.context === 'microsoft'
                    ? 'Read the work note'
                    : 'Explore the project'}
                </Link>
              </article>
            ))}
        </div>
      </section>
    </div>
  )
}
