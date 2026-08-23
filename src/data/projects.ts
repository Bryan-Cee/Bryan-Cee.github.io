export type Project = {
  title: string
  category:
    'Agent infrastructure' | 'Developer tooling' | 'Fintech' | 'Legal tech'
  context: string
  problem: string
  approach: string
  outcome: string
  technologies: readonly string[]
  href?: string
  linkLabel?: string
}

export const projects: readonly Project[] = [
  {
    title: 'Agent configuration standards for a large monorepo',
    category: 'Agent infrastructure',
    context: 'Microsoft · Internal platform work',
    problem:
      'Coding agents need repository-specific context, but unmanaged instructions become inconsistent, stale, and difficult to evaluate.',
    approach:
      'Developed AGENTS.md conventions and configuration patterns that make ownership, scope, and expected agent behavior explicit across a large JavaScript monorepo.',
    outcome:
      'Created a repeatable foundation for teams to configure agents without turning repository guidance into an unstructured prompt archive.',
    technologies: [
      'AGENTS.md',
      'GitHub Copilot CLI',
      'Claude Code',
      'TypeScript',
    ],
  },
  {
    title: 'MCP server and skill benchmarking',
    category: 'Agent infrastructure',
    context: 'Microsoft · Internal research and tooling',
    problem:
      'Tooling teams needed evidence for when an agent capability should be a protocol-backed MCP server or a lightweight skill.',
    approach:
      'Built representative tasks and compared both approaches across reliability, context cost, discoverability, maintenance, and security boundaries.',
    outcome:
      'Turned an architecture debate into a decision framework based on workload shape and operational constraints.',
    technologies: ['MCP', 'Agent skills', 'Evaluation harnesses', 'LLM judges'],
  },
  {
    title: 'Evaluation pipelines for agent changes',
    category: 'Developer tooling',
    context: 'Microsoft · Internal engineering systems',
    problem:
      'Agent prompt and tool changes can look better in a demo while quietly regressing real repository tasks.',
    approach:
      'Designed scenario-based evaluations, structured traces, and LLM-judge rubrics with explicit failure categories and human calibration.',
    outcome:
      'Made agent behavior reviewable and repeatable, so changes can be compared on task outcomes instead of preference.',
    technologies: ['TypeScript', 'LLM judges', 'CI pipelines', 'Kusto'],
  },
  {
    title: 'Finex personal finance tracker',
    category: 'Fintech',
    context: 'Independent product',
    problem:
      'Personal finance tools often make transaction capture too manual for consistent use.',
    approach:
      'Built a focused account and spending tracker as a base for richer transaction ingestion and financial analysis.',
    outcome:
      'Shipped a working product that validates the core tracking workflow and informs a Kenya-first finance platform.',
    technologies: ['TypeScript', 'React', 'Personal finance'],
    href: 'https://finexapp-web.vercel.app/',
    linkLabel: 'View product',
  },
  {
    title: 'Kenyan transaction intelligence',
    category: 'Fintech',
    context: 'Independent product · In development',
    problem:
      'Mobile-money and bank transactions are rich in SMS receipts, but the data remains fragmented and difficult to analyze.',
    approach:
      'Designing a privacy-conscious parsing pipeline that converts transaction messages into normalized, explainable financial records.',
    outcome:
      'Establishing the data layer for automated spending views, cash-flow analysis, and personal finance decisions.',
    technologies: [
      'SMS parsing',
      'TypeScript',
      'Data normalization',
      'Kenyan fintech',
    ],
    href: 'https://github.com/Bryan-Cee?tab=repositories',
    linkLabel: 'Follow on GitHub',
  },
  {
    title: 'Accessible legal workflow tooling',
    category: 'Legal tech',
    context: 'Independent research · Early stage',
    problem:
      'Kenyan legal information and routine workflows can be difficult to navigate without specialist time.',
    approach:
      'Exploring narrow, source-grounded tools that help people structure questions, find relevant material, and prepare for professional review.',
    outcome:
      'Defining a product boundary that improves access without presenting automated output as legal advice.',
    technologies: [
      'Retrieval',
      'Source grounding',
      'Evaluation',
      'Kenyan legal tech',
    ],
    href: 'https://github.com/Bryan-Cee?tab=repositories',
    linkLabel: 'Follow on GitHub',
  },
]
