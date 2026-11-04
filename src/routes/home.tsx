import type { ReactElement } from 'react'
import { Link, useLoaderData } from 'react-router'
import { PostLink } from '../components/PostLink'
import { ProjectRow } from '../components/ProjectRow'
import { projects } from '../data/projects'
import { SITE } from '../data/site'
import { readPublishedPosts } from '../lib/posts.server'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return [
    ...pageMetadata(SITE.title, SITE.description, '/'),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: SITE.fullName,
        alternateName: SITE.name,
        url: SITE.url,
        jobTitle: 'Software Engineer II',
        worksFor: { '@type': 'Organization', name: 'Microsoft' },
        sameAs: [SITE.github, SITE.linkedin],
      },
    },
  ]
}

export const loader = readPublishedPosts

export default function Home(): ReactElement {
  const posts = useLoaderData<typeof loader>()
  const devkit = projects.find((project) => project.slug === 'devkit')
  const supporting = projects.filter((project) =>
    ['finexapp', 'travel-fx'].includes(project.slug),
  )

  return (
    <>
      <section className="shell hero">
        <div className="hero-copy">
          <p className="intro-line">
            Software engineer at Microsoft. Independent maker.
          </p>
          <h1>I build interfaces for people and tools for engineers.</h1>
          <p className="hero-description">
            My work connects frontend development with developer experience:
            products that are clear to use, and workflows that are clear to
            build with.
          </p>
          <div className="actions">
            <a
              className="button"
              href={`mailto:${SITE.email}?subject=Engineering%20role`}
            >
              Discuss a role
            </a>
            <Link className="button button-secondary" to="/resume/">
              View résumé
            </Link>
          </div>
          <p className="hero-location">Based in Nairobi, Kenya.</p>
        </div>
        <figure className="hero-project">
          <Link
            to="/projects/raredraw/"
            aria-label="Explore RareDraw, my card-game project"
          >
            <img
              src="/images/raredraw.jpg"
              alt="RareDraw's real interface for pass-the-phone group games"
              width="1200"
              height="800"
              fetchPriority="high"
            />
          </Link>
          <figcaption>
            <div>
              <span>Currently building</span>
              <strong>RareDraw</strong>
            </div>
            <Link to="/projects/raredraw/">Explore the project</Link>
          </figcaption>
        </figure>
      </section>

      <section
        className="section expertise-section"
        aria-labelledby="expertise-title"
      >
        <div className="shell">
          <div className="section-heading">
            <h2 id="expertise-title">
              Two kinds of work. One engineering mindset.
            </h2>
            <p>Care for the experience, and understand the system behind it.</p>
          </div>
          <div className="discipline-grid">
            <article>
              <h3>Developer platforms</h3>
              <p>
                At Microsoft, I build developer platforms for a large JavaScript
                monorepo. My work spans test infrastructure, dependency-aware
                builds, AI-assisted development, and CI reliability reporting
                backed by Kusto.
              </p>
              <ul className="work-links">
                <li>
                  <strong>Test infrastructure.</strong> I led a{' '}
                  <Link to="/projects/test-runner-migration/">
                    15-package Jest-to-Vitest pilot
                  </Link>{' '}
                  within a 4,000+ package monorepo, with approximately 4x faster
                  test execution and compatibility checks before wider adoption.
                </li>
                <li>
                  <strong>Build feedback.</strong> Moving{' '}
                  <Link to="/projects/build-checks/">
                    post-build work into a dependency-aware graph
                  </Link>{' '}
                  reduced average PR build time by approximately 8.3% against a
                  30-minute reference build.
                </li>
                <li>
                  <strong>AI-assisted versioning.</strong> I owned the design,
                  implementation, testing, and validation of semver suggestions
                  that delivered feedback in about one minute and reduced P90 PR
                  build time by approximately 6.7% against a 30-minute reference
                  build. My{' '}
                  <Link to="/projects/ts-semver-detector/">
                    public static-analysis experiment
                  </Link>{' '}
                  explores a separate approach to the same class of problem.
                </li>
                <li>
                  <strong>Focused tools.</strong> I reduced a developer MCP
                  server's catalog from 38 tools to 15 and its serialized
                  tool-schema size by 62%, replacing redundant integrations with
                  native CLI workflows.
                </li>
              </ul>
            </article>
            <article>
              <h3>Frontend products</h3>
              <p>
                My frontend work spans shipped client features and independent
                products. I use React, TypeScript, and state-management tools to
                turn product requirements into complete user workflows.
              </p>
              <ul className="work-links">
                <li>
                  <strong>Onboarding.</strong> I built the new-user onboarding
                  screens for OfColor, a financial wellness platform.
                </li>
                <li>
                  <strong>Offline, multi-tenant workflows.</strong> For an
                  education PWA, I owned frontend flows for class attendance,
                  planning, and student progress, alongside themed tenant
                  variants. Redux Toolkit managed offline state; a sync control
                  exposed pending uploads, with real-time updates while online.
                </li>
                <li>
                  <strong>End-to-end product work.</strong> I own and build
                  RareDraw personally. Finexapp, Travel FX, and DevKit explore
                  account tracking, offline currency conversion, and everyday
                  developer tasks.
                </li>
              </ul>
              <Link className="text-link" to="/projects/#products">
                See the products
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="selected-title">
        <div className="section-heading heading-with-link">
          <div>
            <h2 id="selected-title">Small products, real engineering.</h2>
            <p>A selection of independent work you can explore.</p>
          </div>
          <Link className="text-link" to="/projects/">
            View all work
          </Link>
        </div>
        <div className="selected-layout">
          <div>{devkit && <ProjectRow project={devkit} />}</div>
          <div className="supporting-projects">
            {supporting.map((project) => (
              <article key={project.slug}>
                <p className="project-status">{project.status}</p>
                <h3>
                  <Link to={`/projects/${project.slug}/`}>{project.title}</Link>
                </h3>
                <p>{project.summary}</p>
                <Link className="text-link" to={`/projects/${project.slug}/`}>
                  Explore {project.title}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section writing-section"
        aria-labelledby="writing-title"
      >
        <div className="shell">
          <div className="section-heading heading-with-link">
            <div>
              <h2 id="writing-title">Thinking in public.</h2>
              <p>Notes on tools, interfaces, and engineering decisions.</p>
            </div>
            <Link className="text-link" to="/writing/">
              Visit the blog
            </Link>
          </div>
          {posts.length > 0 ? (
            posts
              .slice(0, 2)
              .map((post) => <PostLink key={post.slug} post={post} />)
          ) : (
            <p>No articles published yet. Explore the work in the meantime.</p>
          )}
        </div>
      </section>

      <section className="shell contact-callout">
        <div>
          <h2>Building a product or a better way to build one?</h2>
          <p>For frontend and developer-platform roles, get in touch.</p>
        </div>
        <a
          className="button"
          href={`mailto:${SITE.email}?subject=Engineering%20role`}
        >
          Discuss a role
        </a>
      </section>
    </>
  )
}
