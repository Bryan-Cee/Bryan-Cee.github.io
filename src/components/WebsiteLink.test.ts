import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { WebsiteLink } from './WebsiteLink'

describe('website link destinations', () => {
  it.each([
    { href: 'https://github.com/Bryan-Cee/ts-semver-detector', external: true },
    { href: '//github.com/Bryan-Cee', external: true },
    { href: 'https://iamcee.com/projects/', external: false },
    { href: '/projects/', external: false },
    { href: '#experience', external: false },
    { href: 'mailto:cheruiyotbryan@gmail.com', external: false },
  ])('applies the new-tab policy to $href', ({ href, external }) => {
    const html = renderToStaticMarkup(
      createElement(WebsiteLink, { href }, 'Destination'),
    )
    if (external) {
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
      expect(html).toContain('opens in a new tab')
    } else {
      expect(html).not.toContain('target="_blank"')
      expect(html).not.toContain('opens in a new tab')
    }
  })

  it('preserves additional relationship information on external links', () => {
    const html = renderToStaticMarkup(
      createElement(
        WebsiteLink,
        { href: 'https://github.com', rel: 'nofollow' },
        'Source',
      ),
    )
    expect(html).toContain('rel="nofollow noopener noreferrer"')
  })

  it('does not break page rendering for a malformed destination', () => {
    expect(() =>
      renderToStaticMarkup(
        createElement(
          WebsiteLink,
          { href: 'https://[' },
          'Invalid destination',
        ),
      ),
    ).not.toThrow()
  })
})
