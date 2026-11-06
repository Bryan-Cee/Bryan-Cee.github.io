export type Project = {
  slug: string
  title: string
  summary: string
  kind: 'product' | 'platform'
  context: 'independent' | 'microsoft'
  buildMethod?: 'hand-built' | 'ai-assisted'
  status: string
  role: string
  focus: readonly string[]
  href?: string
  repository?: string
  image?: { src: string; alt: string }
  sections: readonly { title: string; body: string }[]
}

export const projects: readonly Project[] = [
  {
    slug: 'raredraw',
    title: 'RareDraw',
    summary:
      'A card-game platform that brings people together around one phone.',
    kind: 'product',
    context: 'independent',
    buildMethod: 'ai-assisted',
    status: 'In development',
    role: 'Solo creator',
    focus: ['Product design', 'Frontend development', 'Group play'],
    href: 'https://raredraw.com',
    image: {
      src: '/images/raredraw.jpg',
      alt: 'The RareDraw interface, with pass-the-phone games for groups',
    },
    sections: [
      {
        title: 'Built for the people in the room',
        body: 'RareDraw is a card-game platform for spending time together. Its pass-the-phone format brings questions, dares, votes, and challenges to friends, families, couples, and parties.',
      },
      {
        title: 'My contribution',
        body: 'I own the whole project and build it personally, from the product idea to the experience people use. It is an independent project, separate from my work at Microsoft.',
      },
      {
        title: 'Still being built',
        body: 'RareDraw is in development. Explore the public site to try the current experience.',
      },
    ],
  },
  {
    slug: 'devkit',
    title: 'DevKit',
    summary:
      'Everyday developer utilities in a focused, browser-based workspace.',
    kind: 'product',
    context: 'independent',
    buildMethod: 'ai-assisted',
    status: 'Public project',
    role: 'Independent project',
    focus: ['React', 'Vite', 'Developer experience'],
    href: 'https://devkit-box.vercel.app/',
    repository: 'https://github.com/Bryan-Cee/devkit',
    image: {
      src: '/images/devkit.jpg',
      alt: 'DevKit showing its browser-based developer utilities',
    },
    sections: [
      {
        title: 'Less context switching',
        body: 'DevKit brings JSON formatting, text conversion, diffing, and other small developer tasks into one interface. A command palette and a shared app shell make the tools easy to reach.',
      },
      {
        title: 'A frontend for developer work',
        body: 'The public React and Vite application includes responsive navigation, per-tool state, and sandboxed previews. It sits at the intersection of my two interests: useful interfaces and better engineering workflows.',
      },
      {
        title: 'Inspect the implementation',
        body: 'The public repository includes setup instructions and a deployment workflow. Explore the live application or read the source to see how its tools fit together.',
      },
    ],
  },
  {
    slug: 'finexapp',
    title: 'Finexapp',
    summary:
      'A personal finance tracker for keeping accounts and spending in view.',
    kind: 'product',
    context: 'independent',
    buildMethod: 'hand-built',
    status: 'Independent project',
    role: 'Product development',
    focus: ['React', 'TypeScript', 'Personal finance'],
    href: 'https://finexapp.vercel.app',
    repository: 'https://github.com/Bryan-Cee/finexapp',
    image: {
      src: '/images/finexapp.png',
      alt: 'Finexapp screenshot placeholder; a real screenshot will replace this image',
    },
    sections: [
      {
        title: 'Make the everyday picture clearer',
        body: 'Finexapp is a personal finance project for tracking accounts and spending. The core product centers on a practical account-tracking workflow rather than a dashboard full of unrelated features.',
      },
      {
        title: 'Product and implementation',
        body: 'The public project combines React and TypeScript with a monorepo structure. It is part of my independent product work alongside developer-platform engineering.',
      },
      {
        title: 'Explore the project',
        body: 'The product link opens the current Finexapp deployment. The repository provides implementation context; some application screens may require sign-in.',
      },
    ],
  },
  {
    slug: 'travel-fx',
    title: 'Travel FX',
    summary:
      'An offline-friendly currency converter with explicit rules for rates and precision.',
    kind: 'product',
    context: 'independent',
    buildMethod: 'ai-assisted',
    status: 'Android release available',
    role: 'Independent project',
    focus: ['React Native', 'TypeScript', 'Offline state'],
    href: 'https://github.com/Bryan-Cee/travel-fx/releases/latest',
    repository: 'https://github.com/Bryan-Cee/travel-fx',
    image: {
      src: '/images/travel-fx.png',
      alt: 'Travel FX screenshot placeholder; a real screenshot will replace this image',
    },
    sections: [
      {
        title: 'Useful without a fresh connection',
        body: 'Travel FX keeps the last successful rate snapshot available offline. Rate source dates and fetch time are kept separate, so cached information does not have to pretend to be current.',
      },
      {
        title: 'Rules before screens',
        body: 'The Expo and React Native application includes a purpose-built calculator parser, reciprocal custom rates, locale-aware formatting, and versioned local persistence. Tests cover conversion rules, storage behavior, and the main converter workflow.',
      },
      {
        title: 'A verifiable release path',
        body: 'The public repository includes CI for type checks, lint, and tests, plus a tagged Android APK release workflow. The release page contains an installable Android app.',
      },
    ],
  },
  {
    slug: 'ts-semver-detector',
    title: 'TypeScript semver detector',
    summary:
      'A personal, work-in-progress CLI that compares TypeScript declaration files and suggests semantic-version changes.',
    kind: 'platform',
    context: 'independent',
    buildMethod: 'ai-assisted',
    status: 'In development',
    role: 'Creator',
    focus: ['TypeScript compiler APIs', 'Static analysis', 'Developer tooling'],
    repository: 'https://github.com/Bryan-Cee/ts-semver-detector',
    sections: [
      {
        title: 'A personal response to a developer problem',
        body: 'I created ts-semver-detector before an AI-assisted solution existed for the version-suggestion problem I was exploring at Microsoft. The public project was a way to make similar benefits available to other developers, without making it part of the Microsoft implementation.',
      },
      {
        title: 'Static analysis, not runtime AI',
        body: 'The CLI uses TypeScript compiler APIs to inspect exported declarations in old and new .d.ts files. Rules compare interfaces, types, functions, classes, and other declarations, then produce change reports and a suggested major, minor, or patch increment. The suggestions are not a proof of complete behavioral compatibility.',
      },
      {
        title: 'A separate path from the Microsoft feature',
        body: 'For the Microsoft workflow, an AI-assisted approach was the better fit. I owned that feature from design through implementation, testing, and validation. This public CLI remained a separate personal project: it did not go into production and is still a work in progress.',
      },
      {
        title: 'What the experiment taught me',
        body: 'The project helped me learn to use AI effectively when writing larger codebases, alongside the static-analysis work itself. AI assistance was part of my development process; the public tool makes its version recommendations through compiler analysis and rules.',
      },
    ],
  },
  {
    slug: 'build-checks',
    title: 'Independent build checks',
    summary:
      'Moved post-build validation and packaging into a dependency-aware graph, reducing average PR build time by approximately 8.3% against a 30-minute reference build.',
    kind: 'platform',
    context: 'microsoft',
    status: 'Selected Microsoft work',
    role: 'Build tooling contribution',
    focus: ['Developer experience', 'Build workflows'],
    sections: [
      {
        title: 'My contribution',
        body: 'I migrated post-build validation and packaging into a dependency-aware build graph so independent tasks could run in parallel. The average PR-build time reduction was approximately 8.3% when expressed against a 30-minute reference build.',
      },
      {
        title: 'The engineering concern',
        body: 'Parallel execution is useful only when the pipeline still respects dependency order. This work connects developer feedback with the structure of the build, rather than treating every check as a separate sequential step.',
      },
    ],
  },
  {
    slug: 'test-runner-migration',
    title: 'A careful test runner migration',
    summary:
      'Led a 15-package Jest-to-Vitest pilot within a 4,000+ package monorepo, with approximately 4x faster test execution and compatibility checks before broader adoption.',
    kind: 'platform',
    context: 'microsoft',
    status: 'Selected Microsoft work',
    role: 'Migration pilot',
    focus: ['Testing', 'Developer workflows'],
    sections: [
      {
        title: 'My contribution',
        body: 'I led a Jest-to-Vitest migration pilot across 15 packages within a monorepo of more than 4,000 packages. The pilot delivered approximately 4x faster test execution while checking compatibility with existing workflows. The pilot scope is distinct from the total size of the monorepo.',
      },
      {
        title: 'The engineering concern',
        body: 'Changing a test runner is a workflow migration, not just a dependency swap. Compatibility needs to be considered before a rollout becomes wider.',
      },
    ],
  },
]

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
