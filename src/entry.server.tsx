import { prerender } from 'react-dom/static'
import { ServerRouter, type EntryContext } from 'react-router'

export default async function handleRequest(
  request: Request,
  status: number,
  headers: Headers,
  context: EntryContext,
): Promise<Response> {
  try {
    const errors: unknown[] = []
    const { prelude, postponed } = await prerender(
      <ServerRouter context={context} url={request.url} />,
      {
        signal: request.signal,
        onError(error: unknown) {
          errors.push(error)
        },
      },
    )
    if (errors.length > 0 || postponed !== null) {
      throw new AggregateError(errors, 'Static page rendering failed.')
    }
    headers.set('Content-Type', 'text/html; charset=utf-8')
    return new Response(prelude, { status, headers })
  } catch (error) {
    throw new Error('Cannot render the complete static page.', { cause: error })
  }
}
