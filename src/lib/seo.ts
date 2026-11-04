import type { MetaDescriptor } from 'react-router'
import { SITE } from '../data/site'

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options: { publishedAt?: string; noindex?: boolean } = {},
): MetaDescriptor[] {
  const fullTitle = title === SITE.title ? title : `${title} - ${SITE.name}`
  const canonical = new URL(path, SITE.url).href
  const image = new URL(SITE.socialImage, SITE.url).href
  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: canonical },
    { property: 'og:site_name', content: SITE.name },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content: 'Bryce Cee - Frontend and developer platforms',
    },
    {
      property: 'og:type',
      content: options.publishedAt ? 'article' : 'website',
    },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    ...(options.publishedAt
      ? [{ property: 'article:published_time', content: options.publishedAt }]
      : []),
    ...(options.noindex ? [{ name: 'robots', content: 'noindex' }] : []),
  ]
}
