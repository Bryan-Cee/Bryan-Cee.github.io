import type { ReactElement, ReactNode } from 'react'
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
} from 'react-router'
import { SiteHeader } from './components/SiteHeader'
import { SiteFooter } from './components/SiteFooter'
import { THEME_BOOTSTRAP } from './components/ThemeToggle'
import { SITE } from './data/site'
import { pageMetadata } from './lib/seo'
import '@fontsource-variable/sora'
import '@fontsource-variable/source-sans-3'
import './styles/global.css'
import './styles/pages.css'
import './styles/reading.css'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(SITE.title, SITE.description, '/')
}

export function Layout({ children }: { children: ReactNode }): ReactElement {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f7f9fc" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        {import.meta.env.PROD && (
          <script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id="71252371-26d9-4dd5-85c7-551f3c225d86"
          />
        )}
        <Meta />
        <link rel="icon" href="/static/favicons/favicon.ico" sizes="any" />
        <link
          rel="apple-touch-icon"
          href="/static/favicons/apple-touch-icon.png"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Bryce Cee - Blog"
          href="/rss.xml"
        />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}

export function ErrorBoundary(): ReactElement {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="shell page-intro">
        <h1>
          {notFound ? 'That page is not here.' : 'This page could not load.'}
        </h1>
        <p>
          {notFound
            ? 'Use the work or blog links to find what you need.'
            : 'Reload the page, or return to the homepage.'}
        </p>
        <a className="button" href="/">
          Return home
        </a>
      </main>
      <SiteFooter />
    </>
  )
}
