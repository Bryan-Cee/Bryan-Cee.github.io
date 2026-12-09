import type { ImageMetadata } from 'astro';
import type { topics } from './site';
import postgresIndexesThumbnail from '../assets/videos/postgres-indexes.jpg';
import copilotMemoryThumbnail from '../assets/videos/copilot-agentic-memory.jpg';

export interface Video {
  id: string;
  title: string;
  topic: (typeof topics)[number];
  thumbnail: ImageMetadata;
  featured?: boolean;
}

export const videos: Video[] = [
  {
    id: 'kCHyPdytqH4',
    title: 'Postgres Indexes Explained',
    topic: 'Developer tools',
    thumbnail: postgresIndexesThumbnail,
    featured: true,
  },
  {
    id: 'XuoFQx17F2c',
    title: 'Building an Agentic Memory System for GitHub Copilot: How it Works',
    topic: 'AI engineering',
    thumbnail: copilotMemoryThumbnail,
  },
];
