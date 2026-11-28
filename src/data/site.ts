// All the portfolio's facts live here, so you can update them without touching layout code.

export const site = {
  name: 'Bryce Cheruiyot',
  brand: 'bryce cee',
  email: 'cheruiyotbryan@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bryan-cee',
  github: 'https://github.com/Bryan-Cee',
  location: 'Nairobi, Kenya',
  // Put your photo at public/images/portrait.jpg and set this to '/images/portrait.jpg'.
  portrait: null as string | null,
};

export const topics = [
  'Developer tools',
  'Design & frontend',
  'AI engineering',
] as const;

export const stats = [
  { value: '7+', label: 'years building software' },
  { value: '4,000+', label: 'packages in the monorepo I support' },
  { value: '1,500+', label: 'builds a day on systems I run' },
  {
    value: '~200',
    label: 'engineering hours saved a quarter by one AI workflow',
    accent: true,
  },
];

export const focus = [
  {
    title: 'Developer tools',
    text: 'Build systems, CI/CD, monorepo tooling and package publishing that stay fast and reliable at scale.',
  },
  {
    title: 'Design & frontend',
    text: 'From Figma mockups to design systems and accessible, fast React interfaces, with care for every detail.',
    passion: true,
  },
  {
    title: 'AI engineering',
    text: 'Coding agents, MCP servers, agent evaluations, and prompt and context engineering that hold up in production.',
  },
];

export const microsoftResults = [
  {
    metric: '10 min → 1 min',
    title: 'AI-assisted build gating',
    text: 'Replaced a manual classification step, saving ~200 engineering hours a quarter. Validated in shadow mode against human reviewers, with a low-confidence fallback.',
  },
  {
    metric: 'Whole tenant',
    title: 'Auth proxy for CI artifacts',
    text: 'Designed and shipped a Node.js/TypeScript proxy on Azure to secure CI and PR artifacts. Owned the RFC to rollout against a hard compliance deadline.',
  },
  {
    metric: '~4× faster tests',
    title: 'Jest → Vitest migration',
    text: 'Led the migration with a 15-package pilot that set the adoption pattern, helping cut P90 pull-request pipelines by 20 minutes.',
  },
  {
    metric: '~17× faster',
    title: 'Package publishing rebuild',
    text: 'Doubled concurrency from 16 to 32 workers and ended recurring npm publishing failures; the versioning stage now runs about 17× faster.',
  },
  {
    metric: '−62% context',
    title: 'MCP server optimization',
    text: "Cut an MCP server's context usage by 62% by reducing tool calls and leaning on CLI options.",
  },
  {
    metric: '−8% P90 builds',
    title: 'Deterministic builds',
    text: 'Hardened BuildXL source-read strictness, removing a class of nondeterministic failures and trimming P90 pull-request builds.',
  },
];

export const microsoftTags = [
  '80+ security issues resolved to zero',
  'P90 build telemetry and alerting',
  "Authored the team's on-call guide",
];

export const designWork = [
  {
    meta: 'GAME · WEB APP · UI REDESIGN',
    title: 'RareDraw',
    text: 'A cards game web app. Redesigned the gameplay, shop, checkout and admin screens.',
    link: { href: 'https://app.raredraw.com', label: 'app.raredraw.com →' },
  },
  {
    meta: 'ACELR8 · RECRUITMENT · 2020',
    title: 'Compass',
    text: 'Turned customer requirements into client-approved, high-fidelity mockups, then built them in React and TypeScript. Cut page-load time by about 50% with bundle analysis, code splitting and lazy loading.',
  },
  {
    meta: 'OFCOLOR · FINANCIAL WELLNESS · 2020–21',
    title: 'OfColor',
    text: 'Responsive, accessible React interfaces for a US financial-wellness platform, built on reusable components with sign-in and permission flows.',
  },
];

export const designSkills = [
  'Figma',
  'Design systems',
  'Storybook',
  'Accessibility',
  'Web performance',
  'Tailwind CSS',
  'Material UI',
  'React Native · Expo',
];

export const experience = [
  {
    when: '2021 — Present',
    title: 'Microsoft East Africa · Software Engineer II',
    text: 'Developer tools, CI/CD and AI-assisted workflows for a 4,000+ package monorepo. Software Engineer from 2021, promoted to Software Engineer II in April 2024.',
  },
  {
    when: '2020 — 2021',
    title: 'Swing Development · Frontend Developer, freelance',
    text: 'React and TypeScript interfaces for OfColor, a US financial-wellness platform on AWS, working independently across time zones.',
  },
  {
    when: '2020',
    title: 'RemoteMore / ACELR8 · Full-Stack Developer, freelance',
    text: 'Built Compass, a recruitment product, from client mockups to production, and cut page-load time by about 50%.',
  },
  {
    when: '2019 — 2021',
    title: 'Techno Brain Group · Software Development Engineer',
    text: 'Moved a monolithic AngularJS app towards microservices with a React and TypeScript frontend, lifting feature-completion rate by about 40%.',
  },
  {
    when: '2018 — 2019',
    title: 'Andela · Software Engineer',
    text: 'Helped launch Converge, a meeting-room booking product, and as Technical Product Owner mentored a four-person team in Rwanda that shipped in three months against a four-month estimate.',
  },
];

export const education = 'BSc Computer Science · University of Nairobi';

export const services = [
  {
    title: 'Design & frontend',
    text: 'From idea to Figma to production: design systems, accessible React and Next.js interfaces, and performance fixes.',
    highlight: true,
  },
  {
    title: 'Faster builds & CI/CD',
    text: 'Audit and speed up slow pipelines, monorepo tooling, test migrations and package publishing.',
  },
  {
    title: 'AI in your workflow',
    text: 'Coding-agent setup, MCP servers, agent evaluations and AI-assisted steps with safe fallbacks.',
  },
];

export const toolbox = [
  'Figma',
  'TypeScript',
  'React · Next.js',
  'Node.js',
  'GraphQL',
  'PostgreSQL',
  'Azure',
  'AWS',
  'Docker',
  'GitHub Actions',
  'BuildXL · Lage',
  'Vitest · Playwright',
  'Kusto · Grafana',
  'MCP',
  'Claude · Copilot · Cursor',
  'React Native',
];
