import type { APIRoute } from 'astro';
import { pngBytes, renderOgImage } from '../../lib/og';

export const prerender = true;

export const GET: APIRoute = async () => {
  const png = await renderOgImage({
    title: 'I write about AI and agentic engineering.',
    footer: 'Alessio Masucci',
  });

  return new Response(pngBytes(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
