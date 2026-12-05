# masushi.dev

Canonical blog of Alessio Masucci, a software engineer who writes about AI and agentic engineering.

Essays are published here first. Copies on dev.to, Hashnode, Medium, and LinkedIn should set their canonical URL to the post on this site.

The site is a fully static [Astro](https://astro.build) build, deployed as [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/). The worker name is `masushi-dev`. The custom domains `masushi.dev` and `www.masushi.dev` are declared in `wrangler.jsonc`.

## Develop

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

`npm run dev` shows drafts. `npm run build` does not.

| Script | What it does |
| --- | --- |
| `npm run dev` | Local site, including drafts |
| `npm run check` | Typecheck |
| `npm run build` | Production build into `dist/` |
| `npm run verify` | Assert the production build has no draft posts |
| `npm run preview` | Serve `dist/` locally |
| `npm run deploy` | `wrangler deploy` of `dist/` |

## Add a post

Create `src/content/blog/your-slug.md` or `.mdx`. The URL is `/blog/your-slug` (the filename, without the extension).

```yaml
title: "Your title"
description: "One or two sentences for the list, the feed, and social cards."
pubDate: 2026-12-05
updatedDate: 2026-12-06 # optional; shown when the UTC day differs from pubDate
tags:
  - agents
heroImage: ./hero.png # optional, path relative to this file
heroAlt: "Describe the image."
heroCredit: "Photographer or source." # optional
heroLicense: "CC BY 4.0" # optional
# canonical: https://example.com/original # optional override; omit it for posts that originate here
draft: true
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `description` | yes | Post list, RSS, and social cards |
| `pubDate` | yes | `YYYY-MM-DD` |
| `updatedDate` | no | Shown only when its UTC day differs from `pubDate` |
| `tags` | no | Each tag gets a page at `/blog/tags/<slug>` |
| `heroImage` | no | Local image next to the post |
| `heroAlt` | with a hero | Required when `heroImage` is set |
| `heroCredit` | no | Shown under the hero |
| `heroLicense` | no | Shown under the hero |
| `canonical` | no | Absolute URL. Omit it to use `https://masushi.dev/blog/<slug>` |
| `draft` | no | Defaults to `false`. `true` is visible in dev and omitted from production |

Posts with `draft: true` are visible in dev and omitted from production builds. With no published posts, the home page and the blog show an empty state.

MDX files can import components from `src/components`. The RSS feed renders the same content as the page, including those components, then sanitizes the HTML.

Images used in posts should live in the repo. The content security policy allows images from this site only.

## Deploy

Deploys run on Cloudflare Workers Builds (Git integration), not on GitHub Actions:

- Worker `masushi-dev`, repository `mscalessio/masushi.dev`, branch `main`, root `/`.
- Build command `npm ci && npm run build`, deploy command `npx wrangler deploy`.
- Every push to `main` builds and deploys. Build logs are in the Cloudflare dashboard under Workers & Pages, masushi-dev, Deployments.

GitHub Actions (`.github/workflows/ci.yml`) only runs install, typecheck, build, and `npm run verify` on pull requests and on `main`. It does not read any secrets and does not deploy.

To deploy by hand from a machine with a logged-in Wrangler session:

```bash
npm run build
npx wrangler deploy
```

`wrangler.jsonc` points static assets at `./dist`, serves `404.html` for unknown URLs, and drops trailing slashes so they match the site's canonical URLs. There is no Worker script. `routes` attaches `masushi.dev` and `www.masushi.dev` as Workers custom domains; Cloudflare manages their DNS records. `www` is redirected to the apex by a zone redirect rule, which is not in this repo.

The worker is also reachable on its `workers.dev` subdomain. Canonical tags, the sitemap, and the RSS feed already use `https://masushi.dev`.

## Feeds and SEO

- RSS with the full post HTML: `/rss.xml`
- Sitemap: `/sitemap-index.xml`
- `robots.txt` points at the sitemap
- Each page sets `rel=canonical` to `https://masushi.dev`
- Posts get an Open Graph image at `/og/<slug>.png`, plus `BlogPosting` JSON-LD
- Other pages share `/og/default.png`

## Analytics

The site ships with no tracking script. To enable Cloudflare Web Analytics, set `PUBLIC_CF_BEACON_TOKEN` at build time (see `.env.example`). The beacon is included only when that variable is set. The content security policy already allows `static.cloudflareinsights.com`.
