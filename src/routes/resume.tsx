import type { ReactElement } from 'react'
import { MDXProvider } from '@mdx-js/react'
import ResumeContent from '../../RESUME.md'
import { pageMetadata } from '../lib/seo'
import { WebsiteLink } from '../components/WebsiteLink'
import { SITE } from '../data/site'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    `${SITE.fullName} - CV`,
    `The CV of ${SITE.fullName}: Microsoft developer-platform engineering, frontend product work, selected projects, and education. Print or save a two-page PDF.`,
    '/resume/',
  )
}

export default function Resume(): ReactElement {
  return (
    <div className="shell resume-page">
      <div className="resume-tools">
        <p>My experience in detail. Print or save a two-page CV for later.</p>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => window.print()}
        >
          Print or save PDF
        </button>
      </div>
      <article className="resume prose">
        <MDXProvider components={{ a: WebsiteLink }}>
          <ResumeContent />
        </MDXProvider>
      </article>
    </div>
  )
}
