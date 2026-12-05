import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);

function read(name) {
  return readFileSync(new URL(name, dist), 'utf8');
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

const required = ['index.html', 'about.html', 'blog.html', '404.html', 'rss.xml', 'robots.txt', 'og/default.png', '_headers'];
for (const file of required) {
  if (!existsSync(new URL(file, dist))) fail(`missing ${file}`);
}

// Draft posts must not ship: derive the leak list from the content itself.
// A draft's page and OG image must be absent, and a tag page must be absent
// when the tag comes only from draft posts (tags used by published posts are fine).
const blogDir = new URL('../src/content/blog/', import.meta.url);

function listPosts(dir, prefix = '') {
  const posts = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isDirectory()) posts.push(...listPosts(new URL(`${entry.name}/`, dir), `${path}/`));
    else if (/\.mdx?$/.test(entry.name)) posts.push(path);
  }
  return posts;
}

function parsePost(path) {
  const source = readFileSync(new URL(path, blogDir), 'utf8');
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? '';
  const slug = path.replace(/\.mdx?$/, '').replace(/\/index$/, '');
  const draft = /^draft:\s*true\s*$/m.test(front);
  const inline = /^tags:\s*\[(.*)\]\s*$/m.exec(front)?.[1];
  const block = /^tags:\s*\r?\n((?:\s+-\s+.*\r?\n?)+)/m.exec(front)?.[1];
  const raw = inline !== undefined ? inline.split(',') : block ? block.split(/\r?\n/).map((line) => line.replace(/^\s+-\s+/, '')) : [];
  const tags = raw.map((tag) => tag.trim().replace(/^["']|["']$/g, '').toLowerCase().replace(/\s+/g, '-')).filter(Boolean);
  return { slug, draft, tags };
}

const posts = existsSync(blogDir) ? listPosts(blogDir).map(parsePost) : [];
const publishedTags = new Set(posts.filter((post) => !post.draft).flatMap((post) => post.tags));
const leaked = ['blog/sample-draft.html', 'og/sample-draft.png'];
for (const post of posts.filter((entry) => entry.draft)) {
  leaked.push(`blog/${post.slug}.html`, `og/${post.slug}.png`);
  for (const tag of post.tags) if (!publishedTags.has(tag)) leaked.push(`blog/tags/${tag}.html`);
}
for (const file of leaked) {
  if (existsSync(new URL(file, dist))) fail(`draft leaked into ${file}`);
}

const index = read('index.html');
const about = read('about.html');
const blog = read('blog.html');
const missing = read('404.html');
const rss = read('rss.xml');
const robots = read('robots.txt');
const headers = read('_headers');

function canonical(html) {
  const match = html.match(/rel="canonical" href="([^"]+)"/);
  return match?.[1];
}

const expectedCanonical = {
  'home': 'https://masushi.dev/',
  'about': 'https://masushi.dev/about',
  'blog': 'https://masushi.dev/blog',
  '404': 'https://masushi.dev/404',
};
const actualCanonical = {
  home: canonical(index),
  about: canonical(about),
  blog: canonical(blog),
  '404': canonical(missing),
};
function ogUrl(html) {
  const match = html.match(/property="og:url" content="([^"]+)"/);
  return match?.[1];
}

for (const [page, href] of Object.entries(expectedCanonical)) {
  if (actualCanonical[page] !== href) {
    fail(`${page} canonical is ${actualCanonical[page] ?? 'missing'}, expected ${href}`);
  }
}
const pagesByName = { home: index, about, blog, '404': missing };
for (const [page, href] of Object.entries(expectedCanonical)) {
  if (ogUrl(pagesByName[page]) !== href) {
    fail(`${page} og:url does not match its canonical URL`);
  }
}
if (!missing.includes('noindex')) fail('404 is missing noindex');
if (!blog.includes('href="/blog" aria-current="page"')) {
  fail('blog page does not mark the Blog nav item as current');
}
for (const html of [index, about, blog, missing]) {
  if (/TODO/.test(html)) fail('TODO text is visible on a page');
}
if (!about.includes('https://trytracky.app')) fail('about page is missing the Tracky link');
if (!index.includes('https://www.linkedin.com/in/alessiomasucci')) fail('LinkedIn link missing from the footer');

const privacyLine = 'Cookieless, privacy-friendly analytics via PostHog EU';
for (const [page, html] of Object.entries(pagesByName)) {
  if (!html.includes(privacyLine)) fail(`${page} is missing the PostHog privacy line`);
}

const pages = [index, about, blog, missing];
for (const html of pages) {
  if (!html.includes('rel="canonical"')) fail('a page is missing rel=canonical');
  if (html.includes('sample-draft') || html.includes('A draft sample of this blog')) {
    fail('draft sample is visible in a production page');
  }
  if (/google-analytics|googletagmanager|plausible|cloudflareinsights/i.test(html)) {
    fail('a tracking script shipped without a beacon token');
  }
}

if (!rss.includes('<rss') || !rss.includes('Alessio Masucci') || rss.includes('sample-draft')) {
  fail('RSS feed is missing its channel or includes the draft');
}
if (rss.includes('<item>') && !rss.includes('xmlns:content')) {
  fail('RSS items are missing the content namespace');
}

if (!robots.includes('Sitemap: https://masushi.dev/sitemap-index.xml')) {
  fail('robots.txt is missing the sitemap');
}

const sitemapFiles = readdirSync(dist).filter((name) => name.startsWith('sitemap'));
if (sitemapFiles.length === 0) fail('sitemap was not generated');
for (const name of sitemapFiles) {
  const xml = read(name);
  if (xml.includes('sample-draft')) fail(`${name} includes the draft`);
}

const png = readFileSync(new URL('og/default.png', dist));
if (png[0] !== 0x89 || png[1] !== 0x50 || png[2] !== 0x4e || png[3] !== 0x47) {
  fail('default OG image is not a PNG');
}

function htmlFiles(dir = dist) {
  const out = [];
  function walk(url) {
    for (const entry of readdirSync(url, { withFileTypes: true })) {
      const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), url);
      if (entry.isDirectory()) walk(child);
      else if (entry.name.endsWith('.html')) out.push({ url: child, rel: child.href.slice(dist.href.length) });
    }
  }
  walk(dir);
  return out;
}

function scriptSrcDirective(headerText) {
  const line = headerText.split(/\r?\n/).find((row) => /^\s*Content-Security-Policy:/i.test(row));
  if (!line) return null;
  const policy = line.replace(/^\s*Content-Security-Policy:\s*/i, '');
  const directive = policy
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('script-src '));
  return directive ?? null;
}

function inlineJsSources(html) {
  const sources = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) {
    const attrs = match[1];
    if (/\bsrc\s*=/.test(attrs)) continue;
    const typeMatch = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
    const type = (typeMatch ? typeMatch[1] : 'text/javascript').toLowerCase();
    if (type === 'application/ld+json' || type === 'application/json' || type === 'importmap') continue;
    sources.push(match[2]);
  }
  return sources;
}

const scriptSrc = scriptSrcDirective(headers);
if (!scriptSrc) {
  fail('CSP script-src is missing from _headers');
} else {
  if (/\bunsafe-inline\b/.test(scriptSrc)) {
    fail("CSP script-src includes 'unsafe-inline'");
  }
  const allowedHashes = new Set([...scriptSrc.matchAll(/'sha256-([^']+)'/g)].map((match) => match[1]));

  let sawThemeBootstrap = false;
  let sawExternalModule = false;

  for (const file of htmlFiles()) {
    const html = readFileSync(file.url, 'utf8');
    for (const source of inlineJsSources(html)) {
      const hash = createHash('sha256').update(source).digest('base64');
      if (!allowedHashes.has(hash)) {
        fail(`${file.rel} has an inline script not allowed by CSP. Missing 'sha256-${hash}'`);
      }
      if (
        source.includes('localStorage.getItem("theme")') &&
        source.startsWith('(function(){') &&
        source.includes('data-theme')
      ) {
        sawThemeBootstrap = true;
      }
    }
    if (/<script\b[^>]*\bsrc="\/_astro\/[^"]+\.js"/i.test(html)) {
      sawExternalModule = true;
    }
  }

  if (!sawThemeBootstrap) {
    fail('theme bootstrap script missing from HTML or no longer matches the expected inline IIFE');
  }
  if (!sawExternalModule) {
    fail('page scripts were inlined instead of emitted under /_astro/; CSP would block the theme toggle');
  }
}

const connectSrc = (() => {
  const line = headers.split(/\r?\n/).find((row) => /^\s*Content-Security-Policy:/i.test(row));
  if (!line) return null;
  const policy = line.replace(/^\s*Content-Security-Policy:\s*/i, '');
  return (
    policy
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('connect-src ')) ?? null
  );
})();
if (!connectSrc) {
  fail('CSP connect-src is missing from _headers');
} else if (!connectSrc.includes('https://eu.i.posthog.com')) {
  fail('CSP connect-src is missing https://eu.i.posthog.com');
}

const posthogKey = 'phc_kuxmg4hW2Uhgskd5RXzaSUPDnhjrqjZiTu7TxRyPXUrQ';
const posthogHost = 'https://eu.i.posthog.com';
let posthogInBundle = false;
const astroDir = new URL('_astro/', dist);
if (existsSync(astroDir)) {
  for (const name of readdirSync(astroDir)) {
    if (!name.endsWith('.js')) continue;
    const source = readFileSync(new URL(name, astroDir), 'utf8');
    if (source.includes(posthogKey) && source.includes(posthogHost) && source.includes('memory')) {
      posthogInBundle = true;
    }
  }
}
if (!posthogInBundle) {
  fail('production JS under /_astro/ is missing the bundled PostHog client (key, EU host, or memory persistence)');
}

for (const file of htmlFiles()) {
  const html = readFileSync(file.url, 'utf8');
  if (html.includes(posthogKey)) {
    fail(`${file.rel} embeds the PostHog key in HTML; it must live in a /_astro/ module script`);
  }
  for (const source of inlineJsSources(html)) {
    if (/posthog|eu\.i\.posthog\.com/i.test(source)) {
      fail(`${file.rel} has PostHog code in an inline script, which CSP would block`);
    }
  }
}

const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
if (!wrangler.includes('"name": "masushi-dev"')) fail('worker name is not masushi-dev');
if (!/"custom_domain"\s*:\s*true/.test(wrangler)) fail('wrangler config is missing the masushi.dev custom domain');

if (process.exitCode) {
  process.exit(process.exitCode);
}

console.log('production build excludes the draft and includes canonical, RSS, sitemap, and OG assets');
