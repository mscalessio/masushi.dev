import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { ogFooter, pngBytes, renderOgImage } from '../../lib/og';
import { getPublishedPosts } from '../../lib/posts';

export const prerender = true;

interface Props {
  slug: string;
  title: string;
  footer: string;
  hasHero: boolean;
}

export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      slug: post.id,
      title: post.data.title,
      footer: ogFooter(post.data.tags),
      hasHero: Boolean(post.data.heroImage),
    },
  }));
}

async function readPostCoverPng(slug: string): Promise<Uint8Array | null> {
  const candidates = [
    join(process.cwd(), 'src/content/blog', slug, 'hero.png'),
    join(process.cwd(), 'src/content/blog', `${slug}.png`),
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      return new Uint8Array(await readFile(file));
    }
  }
  return null;
}

export const GET: APIRoute = async ({ props }) => {
  const { slug, title, footer, hasHero } = props as Props;
  const coverPng = hasHero ? await readPostCoverPng(slug) : null;
  const png = coverPng ?? (await renderOgImage({ title, footer }));

  return new Response(pngBytes(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
