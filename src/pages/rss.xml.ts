import mdxRenderer from '@astrojs/mdx/server.js';
import rss from '@astrojs/rss';
import { getImage } from 'astro:assets';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import type { APIContext } from 'astro';
import sanitizeHtml from 'sanitize-html';
import { SITE } from '../consts';
import { absoluteUrl } from '../lib/format';
import { getPublishedPosts, type Post } from '../lib/posts';

export const prerender = true;

type Container = Awaited<ReturnType<typeof AstroContainer.create>>;

async function renderPostBody(container: Container, post: Post): Promise<string> {
  const { Content } = await render(post);
  return container.renderToString(Content);
}

function absolutize(html: string, site: URL): string {
  return html.replace(/(href|src)="(\/(?!\/)[^"]*)"/g, (_match, attr: string, path: string) => {
    return `${attr}="${new URL(path, site).href}"`;
  });
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(context: APIContext) {
  const site = context.site;
  if (!site) {
    throw new Error('astro.config site is required to build the RSS feed.');
  }

  const posts = await getPublishedPosts();
  const items = [];
  const container = await AstroContainer.create();
  container.addServerRenderer({ renderer: mdxRenderer });

  for (const post of posts) {
    const rendered = await renderPostBody(container, post);
    let hero = '';
    if (post.data.heroImage && post.data.heroAlt) {
      const image = await getImage({ src: post.data.heroImage, width: 1200, format: 'webp' });
      const src = new URL(image.src, site).href;
      const caption = [post.data.heroCredit, post.data.heroLicense].filter(Boolean).join(' · ');
      hero = `<figure><img src="${src}" alt="${escapeText(post.data.heroAlt)}" />${
        caption ? `<figcaption>${escapeText(caption)}</figcaption>` : ''
      }</figure>`;
    }

    const combined = absolutize(
      `${hero}<p>${escapeText(post.data.description)}</p>${rendered}`,
      site,
    );
    const content = sanitizeHtml(combined, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption']),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        a: ['href', 'name', 'target', 'rel'],
        img: ['src', 'alt', 'title', 'width', 'height'],
        code: ['class'],
      },
    });

    items.push({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: absoluteUrl(`/blog/${post.id}`),
      categories: [...post.data.tags],
      customData: `<dc:creator>${escapeText(SITE.name)}</dc:creator>`,
      content,
    });
  }

  return rss({
    title: SITE.name,
    description: SITE.description,
    site,
    trailingSlash: false,
    stylesheet: '/rss.xsl',
    xmlns: {
      dc: 'http://purl.org/dc/elements/1.1/',
    },
    customData: '<language>en-gb</language>',
    items,
  });
}
