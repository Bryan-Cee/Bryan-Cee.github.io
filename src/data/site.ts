// All the portfolio's facts live here, so you can update them without touching layout code.

export const experienceStartYear = 2018;
export const experienceStartMonth = 11;

export const site = {
  name: 'Brian Cheruiyot',
  brand: 'Bryce Cee',
  tagline: 'Tech, life & learning',
  description:
    "Tech, projects, and life beyond the code. I'm Bryce Cee, sharing what I'm building, what I'm learning, and experiences along the way.",
  bio: "Software engineer at Microsoft, sharing what I'm building, what I'm learning, and life beyond the screen.",
  email: 'hi@iamcee.com',
  linkedin: 'https://www.linkedin.com/in/bryan-cee',
  github: 'https://github.com/Bryan-Cee',
  youtube: 'https://www.youtube.com/@bryce_cee',
  x: 'https://x.com/cee_bryce',
  location: 'Nairobi, Kenya',
  portrait: '/images/portrait.jpg' as string | null,
};

export const topics = [
  'Developer tools',
  'Design & frontend',
  'AI engineering',
  'Life & learning',
] as const;

export const focus = [
  {
    title: 'Tech & building',
    text: "The tools I'm trying, the things I'm making, and what I learn along the way. Sometimes a deep dive, sometimes a small experiment.",
  },
  {
    title: 'Life beyond the screen',
    text: "Everyday experiences, personal growth, and the things I'm figuring out outside work. There's more to the story than the code.",
    highlight: true,
  },
  {
    title: 'Work & learning',
    text: 'Lessons from building software',
    experienceSuffix:
      ", the questions I'm asking now, and the skills I'm learning next.",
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
    text: 'A cards game web app. Designed and built the product from the ground up.',
    link: { href: 'https://app.raredraw.com', label: 'app.raredraw.com' },
  },
  {
    meta: 'ACELR8 · RECRUITMENT · 2020',
    title: 'Compass',
    text: 'Turned customer requirements into client-approved, high-fidelity mockups, then built them in React and TypeScript. Cut page-load time by about 50% with bundle analysis, code splitting and lazy loading.',
  },
  {
    meta: 'OFCOLOR · FINANCIAL WELLNESS · 2020-21',
    title: 'OfColor',
    text: 'Responsive, accessible React interfaces for a US financial-wellness platform, built on reusable components with sign-in and permission flows.',
  },
];

export const designSkills = [
  'Design systems',
  'Storybook',
  'Accessibility',
  'Web performance',
  'Tailwind CSS',
  'React Native · Expo',
];

export const experience = [
  {
    id: 'microsoft',
    company: 'Microsoft',
    logo: {
      src: '/images/companies/microsoft.png',
      width: 216,
      height: 46,
      source:
        'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE1Mu3b?ver=5c31',
    },
    when: '2021 — Present',
    title: 'Microsoft East Africa · Software Engineer II',
    text: 'Developer tools, CI/CD and AI-assisted workflows for a 4,000+ package monorepo. Software Engineer from 2021, promoted to Software Engineer II in April 2024.',
  },
  {
    id: 'swingdev',
    company: 'Swing Development / SwingDev',
    logo: {
      src: '/images/companies/swingdev.svg',
      width: 303,
      height: 61,
      source: 'https://www.swing.dev/swingdev-logo.svg',
    },
    when: '2020 — 2021',
    title: 'Swing Development · Frontend Developer, freelance',
    text: 'React and TypeScript interfaces for OfColor, a US financial-wellness platform on AWS, working independently across time zones.',
  },
  {
    id: 'remotemore',
    company: 'RemoteMore',
    logo: {
      src: '/images/companies/remotemore.svg',
      width: 200,
      height: 31,
      source: 'https://remotemore.com/images/full-logo.svg',
    },
    when: '2020',
    title: 'RemoteMore / ACELR8 · Full-Stack Developer, freelance',
    text: 'Built Compass, a recruitment product, from client mockups to production, and cut page-load time by about 50%.',
  },
  {
    id: 'techno-brain',
    company: 'Techno Brain Group',
    logo: {
      src: '/images/companies/techno-brain.png',
      width: 432,
      height: 120,
      source:
        'https://tbgwebsite.s3.eu-west-1.amazonaws.com/storage/uploads/2025/02/01221229/TBL-Full-Color2.png',
    },
    when: '2019 — 2021',
    title: 'Techno Brain Group · Software Development Engineer',
    text: 'Moved a monolithic AngularJS app to React and TypeScript frontend, lifting feature-completion rate by about 40%.',
  },
  {
    id: 'andela',
    company: 'Andela',
    logo: {
      src: '/images/companies/andela.svg',
      width: 103,
      height: 26,
      source:
        'https://cdn.prod.website-files.com/68d70d46269e8933e5f35eee/69b2b87d88b723bf4373d094_andela_logo.svg',
    },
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
