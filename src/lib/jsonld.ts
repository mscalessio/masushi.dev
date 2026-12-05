import type { Post } from './posts';
import { SITE, socialLinks } from '../consts';
import { absoluteUrl } from './format';

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: 'en',
    author: {
      '@type': 'Person',
      name: SITE.name,
      url: SITE.url,
      sameAs: socialLinks.map((link) => link.href),
    },
  };
}

export function blogPostingJsonLd(post: Post, canonical: string, image: string): Record<string, unknown> {
  const published = post.data.pubDate.toISOString();
  const modified = (post.data.updatedDate ?? post.data.pubDate).toISOString();
  const words = post.body?.trim().split(/\s+/).filter(Boolean).length;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title,
    description: post.data.description,
    datePublished: published,
    dateModified: modified,
    inLanguage: 'en',
    keywords: post.data.tags,
    url: canonical,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
    image: [image],
    ...(typeof words === 'number' ? { wordCount: words } : {}),
    author: {
      '@type': 'Person',
      name: SITE.name,
      url: absoluteUrl('/about'),
    },
  };
}
