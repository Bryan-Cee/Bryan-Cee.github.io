import type { ReactElement } from 'react'
import {
  Link,
  useLoaderData,
  type LoaderFunctionArgs,
  type MetaFunction,
} from 'react-router'
import { getProject, type Project } from '../data/projects'
import { SITE } from '../data/site'
import { pageMetadata } from '../lib/seo'
import { WebsiteLink } from '../components/WebsiteLink'

export function loader({ params }: LoaderFunctionArgs): Project {
  const project = getProject(params.slug)
  if (!project) throw new Response('Project not found', { status: 404 })
  return project
}

export const meta: MetaFunction<typeof loader> = ({ loaderData: data }) =>
  data
    ? pageMetadata(data.title, data.summary, `/projects/${data.slug}/`)
    : pageMetadata(
        'Project not found',
        'This project is not available.',
        '/projects/',
        { noindex: true },
      )

export default function ProjectPage(): ReactElement {
  const project = useLoaderData<typeof loader>()
  return (
    <div className="shell project-detail">
      <header className="page-intro">
        <Link className="back-link" to="/projects/">
          All work
        </Link>
        <p className="project-status">{project.status}</p>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <div className="actions">
          {project.href && (
            <WebsiteLink className="button" href={project.href}>
              {project.slug === 'travel-fx'
                ? 'View the release'
                : 'Visit the project'}
            </WebsiteLink>
          )}
          {project.repository && (
            <WebsiteLink
              className="button button-secondary"
              href={project.repository}
            >
              View source
            </WebsiteLink>
          )}
        </div>
      </header>
      {project.image && (
        <img
          className="detail-image"
          src={project.image.src}
          alt={project.image.alt}
          width="1200"
          height="800"
        />
      )}
      <div className="project-story">
        <aside>
          <dl>
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>{project.focus.join(', ')}</dd>
            </div>
          </dl>
        </aside>
        <div className="prose">
          {project.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          {project.context === 'microsoft' && (
            <p className="disclosure-note">
              A reviewed Microsoft work summary. Only approved descriptions and
              aggregate outcomes are shared; internal artifacts remain private.
            </p>
          )}
        </div>
      </div>
      <div className="detail-contact">
        <p>Working on a similar engineering problem?</p>
        <a
          className="text-link"
          href={`mailto:${SITE.email}?subject=Engineering%20role`}
        >
          Discuss a role
        </a>
      </div>
    </div>
  )
}
