import type { ComponentPropsWithoutRef, ReactElement } from 'react'
import { SITE } from '../data/site'

const portfolioHostname = new URL(SITE.url).hostname

function isExternalWebLink(href: string | undefined): boolean {
  if (!href) return false
  try {
    const url = new URL(href, SITE.url)
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.hostname !== portfolioHostname
    )
  } catch {
    return false
  }
}

export function WebsiteLink({
  href,
  children,
  target,
  rel,
  ...props
}: ComponentPropsWithoutRef<'a'>): ReactElement {
  const external = isExternalWebLink(href)
  return (
    <a
      {...props}
      href={href}
      target={external ? '_blank' : target}
      rel={
        external
          ? [rel, 'noopener', 'noreferrer'].filter(Boolean).join(' ')
          : rel
      }
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
