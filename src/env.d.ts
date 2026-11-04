/// <reference types="vite/client" />

declare module '*.md' {
  import type { FunctionComponent } from 'react'
  const Content: FunctionComponent
  export default Content
}

declare module '*.mdx' {
  import type { FunctionComponent } from 'react'
  const Content: FunctionComponent
  export default Content
}
