import type { Config } from '@react-router/dev/config'
import { projects } from './src/data/projects'

export default {
  appDirectory: 'src',
  ssr: false,
  prerender({ getStaticPaths }) {
    return [
      ...getStaticPaths().map((path) =>
        path === '/' ? path : `${path.replace(/\/$/, '')}/`,
      ),
      ...projects.map((project) => `/projects/${project.slug}/`),
      '/404/',
    ]
  },
} satisfies Config
