import { getCollection, type CollectionEntry } from 'astro:content';
import { tagSlug } from './format';

export type Post = CollectionEntry<'blog'>;

export interface TagSummary {
  slug: string;
  label: string;
  count: number;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => {
    const byDate = b.data.pubDate.getTime() - a.data.pubDate.getTime();
    if (byDate !== 0) return byDate;
    return a.data.title.localeCompare(b.data.title, 'en');
  });
}

export function collectTags(posts: Post[]): TagSummary[] {
  const map = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { slug, label: tag, count: 1 });
      }
    }
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label, 'en'));
}

export function postsForTag(posts: Post[], slug: string): Post[] {
  return posts.filter((post) => post.data.tags.some((tag) => tagSlug(tag) === slug));
}
