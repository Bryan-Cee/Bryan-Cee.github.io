import type { ReactElement } from 'react'
import { Link } from 'react-router'
import type { Project } from '../data/projects'

export function ProjectRow({ project }: { project: Project }): ReactElement {
  return (
    <article className={`project-row ${project.image ? 'has-visual' : ''}`}>
      {project.image && (
        <Link
          className="project-image"
          to={`/projects/${project.slug}/`}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={project.image.src}
            alt=""
            width="1200"
            height="800"
            loading="lazy"
          />
        </Link>
      )}
      <div className="project-row-copy">
        <p className="project-status">{project.status}</p>
        <h3>
          <Link to={`/projects/${project.slug}/`}>{project.title}</Link>
        </h3>
        <p>{project.summary}</p>
        <ul className="tags" aria-label="Focus areas">
          {project.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link className="text-link" to={`/projects/${project.slug}/`}>
          Explore {project.title}
        </Link>
      </div>
    </article>
  )
}
