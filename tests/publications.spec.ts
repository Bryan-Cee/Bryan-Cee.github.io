import { expect, test } from '@playwright/test';
import type { CollectionEntry } from 'astro:content';
import type { Video } from '../src/data/content';
import { mergePublications } from '../src/lib/publications';

const video: Video = {
  id: 'kCHyPdytqH4',
  title: 'Video title',
  topic: 'Developer tools',
  thumbnail: { src: '/test.jpg', width: 1280, height: 720, format: 'jpg' },
};

function article(id: string, videoId?: string): CollectionEntry<'blog'> {
  return {
    id,
    collection: 'blog',
    body: 'Article body.',
    data: {
      title: `Article ${id}`,
      excerpt: 'Article summary.',
      date: new Date('2026-12-01'),
      topic: 'Developer tools',
      featured: false,
      draft: false,
      playground: false,
      videoId,
    },
  } as CollectionEntry<'blog'>;
}

test('a shared topic does not pair unrelated articles and videos', () => {
  const post = article('unrelated');
  const entries = mergePublications([post], [video]);
  expect(entries).toHaveLength(2);
  expect(entries[0].article).toBe(post);
  expect(entries[0].video).toBeUndefined();
  expect(entries[1].video).toBe(video);
  expect(entries[1].article).toBeUndefined();
});

test('an explicit pairing produces one entry with both formats and preserves the video feature', () => {
  const post = article('paired', video.id);
  const featuredVideo = { ...video, featured: true };
  const entries = mergePublications([article('other'), post], [featuredVideo]);
  expect(entries).toHaveLength(2);
  expect(entries[0]).toMatchObject({
    title: post.data.title,
    article: post,
    video: featuredVideo,
    featured: true,
  });
  expect(entries.filter((entry) => entry.video?.id === video.id)).toHaveLength(
    1,
  );
});

test('unknown video references fail instead of silently dropping a format', () => {
  expect(() =>
    mergePublications([article('unknown', 'missing-id_')], [video]),
  ).toThrow('references unknown video');
});

test('two articles cannot silently consume the same video', () => {
  expect(() =>
    mergePublications(
      [article('first', video.id), article('second', video.id)],
      [video],
    ),
  ).toThrow('paired with more than one article');
});
