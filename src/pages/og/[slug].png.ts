import type { APIRoute } from 'astro';
import { ogFooter, pngBytes, renderOgImage } from '../../lib/og';
import { getPublishedPosts } from '../../lib/posts';

export const prerender = true;

interface Props {
  title: string;
  footer: string;
}

export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      title: post.data.title,
      footer: ogFooter(post.data.tags),
    },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { title, footer } = props as Props;
  const png = await renderOgImage({ title, footer });

  return new Response(pngBytes(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
