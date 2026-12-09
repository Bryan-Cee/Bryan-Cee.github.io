import type { CollectionEntry } from 'astro:content';
import type { Video } from '../data/content';

export interface Publication {
  id: string;
  title: string;
  topic: Video['topic'];
  article?: CollectionEntry<'blog'>;
  video?: Video;
  featured: boolean;
}

export function mergePublications(
  posts: CollectionEntry<'blog'>[],
  videos: Video[],
): Publication[] {
  const paired = new Set<string>();
  const articles: Publication[] = posts.map((article) => {
    const { videoId } = article.data;
    const video = videoId
      ? videos.find((candidate) => candidate.id === videoId)
      : undefined;
    if (videoId && !video) {
      throw new Error(
        `Article "${article.id}" references unknown video "${videoId}".`,
      );
    }
    if (video && paired.has(video.id)) {
      throw new Error(
        `Video "${video.id}" is paired with more than one article.`,
      );
    }
    if (video) paired.add(video.id);
    return {
      id: `article-${article.id}`,
      title: article.data.title,
      topic: article.data.topic,
      article,
      video,
      featured: article.data.featured || video?.featured === true,
    };
  });
  const standalone: Publication[] = videos
    .filter((video) => !paired.has(video.id))
    .map((video) => ({
      id: `video-${video.id}`,
      title: video.title,
      topic: video.topic,
      video,
      featured: video.featured === true,
    }));

  return [...articles, ...standalone].sort(
    (a, b) => Number(b.featured) - Number(a.featured),
  );
}
