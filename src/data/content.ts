import postgresIndexesThumbnail from '../assets/videos/postgres-indexes.jpg';
import copilotMemoryThumbnail from '../assets/videos/copilot-agentic-memory.jpg';

export const videos = [
  {
    id: 'kCHyPdytqH4',
    title: 'Postgres Indexes Explained',
    topic: 'Developer tools',
    thumbnail: postgresIndexesThumbnail,
  },
  {
    id: 'XuoFQx17F2c',
    title: 'Building an Agentic Memory System for GitHub Copilot: How it Works',
    topic: 'AI engineering',
    thumbnail: copilotMemoryThumbnail,
  },
];

export type Video = (typeof videos)[number];
export const featuredVideo = videos[0];

export const contentSeries = [
  {
    topic: 'Developer tools',
    title: 'Faster builds',
    description:
      'Speeding up CI, test migrations, monorepo tooling and the numbers behind each change.',
  },
  {
    topic: 'Design & frontend',
    title: 'Interface craft',
    description:
      'Redesign teardowns, mockup-to-React builds, accessibility fixes and performance wins.',
  },
  {
    topic: 'AI engineering',
    title: 'AI in the workflow',
    description:
      "Coding agents, MCP servers and evals: what works in real engineering work, and what doesn't.",
  },
];
