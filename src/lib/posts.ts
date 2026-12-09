import { getCollection, type CollectionEntry } from 'astro:content';

export const topicColor: Record<
  CollectionEntry<'blog'>['data']['topic'],
  string
> = {
  'Developer tools': '#0e1116',
  'Design & frontend': '#e9a23b',
  'AI engineering': '#5b6270',
  'Life & learning': '#e9a23b',
};

/** Published posts, newest first. Drafts are included only while running `npm run dev`. */
export async function getPosts() {
  const posts = await getCollection(
    'blog',
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function readingTime(body: string | undefined) {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}
