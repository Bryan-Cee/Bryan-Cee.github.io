import type { ReactElement } from 'react'
import ResumeContent from '../../RESUME.md'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'Résumé',
    'Experience, selected projects, and skills across developer platforms and frontend development. Print or save Bryce Cee’s résumé as a PDF.',
    '/resume/',
  )
}

export default function Resume(): ReactElement {
  return (
    <div className="shell resume-page">
      <div className="resume-tools">
        <p>A focused view of my experience. Print or save a PDF for later.</p>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => window.print()}
        >
          Print or save PDF
        </button>
      </div>
      <article className="resume prose">
        <ResumeContent />
      </article>
    </div>
  )
}
