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

const leaked = ['blog/sample-draft.html', 'og/sample-draft.png', 'blog/tags/writing.html', 'blog/tags/agents.html'];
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

const script = index.match(/<script>(\(function\(\)\{try\{var stored=localStorage[\s\S]*?\}\)\(\);)<\/script>/);
if (!script) fail('theme script missing from home HTML');
const hash = createHash('sha256').update(script[1]).digest('base64');
if (!headers.includes(`'sha256-${hash}'`)) {
  fail(`CSP hash does not match the theme script. Expected sha256-${hash}`);
}

const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
if (!wrangler.includes('"name": "masushi-dev"')) fail('worker name is not masushi-dev');
if (!/"custom_domain"\s*:\s*true/.test(wrangler)) fail('wrangler config is missing the masushi.dev custom domain');

if (process.exitCode) {
  process.exit(process.exitCode);
}

console.log('production build excludes the draft and includes canonical, RSS, sitemap, and OG assets');
