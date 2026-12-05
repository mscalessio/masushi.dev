# masushi.dev — Riso Ledger Design Specification (Round 2)

Production design system for **masushi.dev**, built directly on Alessio Masucci’s binding **Riso Ledger** two-ink risograph cover identity (`#F2EBDD` cream paper, `#14110F` ink, `#E8452C` vermilion, `#6B6257` muted). Zero third-party runtime requests; all fonts self-hosted (OFL-1.1) in `src/assets/fonts/riso/` and static OG instances in `src/assets/fonts/og/`.

---

## 1. Color Palette & Computed WCAG 2.1 Contrast

| Token | Role | Light (Cream Paper) | Dark (Ink-Black Paper) | Light Contrast (vs `--bg` / `--surface`) | Dark Contrast (vs `--bg` / `--surface`) |
| --- | --- | --- | --- | --- | --- |
| `--bg` | Page paper stock | `#F2EBDD` | `#14110F` | — | — |
| `--surface` | Inset / colophon / callout | `#EAE1CF` | `#1E1A16` | — | — |
| `--surface-elev` | Elevated plate frame | `#F7F2E7` | `#25201B` | — | — |
| `--ink` | Primary ink & headings | `#14110F` | `#F2EBDD` | **15.85:1** / **14.48:1** (AAA) | **15.85:1** / **14.58:1** (AAA) |
| `--muted` | Secondary copy & labels | `#6B6257` | `#B8AFA0` | **5.04:1** / **4.61:1** (AA) | **8.67:1** / **7.97:1** (AAA) |
| `--vermilion` | Brand ink (dots, doorway, borders, fills) | `#E8452C` | `#E8452C` | **3.33:1** (AA Large/UI) | **4.76:1** (AA) |
| `--accent` | Accessible small links & kickers | `#B82B16` | `#F3634C` | **5.21:1** / **4.76:1** (AA) | **6.00:1** / **5.52:1** (AA) |
| `--on-vermilion` | Text/icons on `--vermilion` | `#14110F` | `#14110F` | **4.76:1** (AA) | **4.76:1** (AA) |
| `--code-ink` / `--code-bg` | Code listing text / stock | `#14110F` / `#E8DFCD` | `#F2EBDD` / `#1A1613` | **14.21:1** (AAA) | **15.16:1** (AAA) |
| `--line` / `--line-strong` | Hairline / ink plate rules | `rgba(20,17,15,.22)` / `#14110F` | `rgba(242,235,221,.22)` / `#F2EBDD` | Structural | Structural |

*Shiki code tokens*: `--riso-code-token-keyword`/`constant` (`#B82B16` light / `#F3634C` dark), `string` (`#4E4337` / `#DFC8A8`), `comment` (`#635A50` / `#A69C8E`), `punctuation` (`#595047` / `#B8AFA0`) — all ≥ 4.76:1 AA on `--code-bg`.

---

## 2. Type Scale & Measures (OFL-1.1 Self-Hosted)

- **Display**: `Fraunces` 600 (`-0.02em`), 400 italic for blockquotes; fallback `Fraunces Fallback` (`size-adjust: 105%`).
- **Body**: `IBM Plex Sans` 400/500/600; fallback `IBM Plex Sans Fallback` (`size-adjust: 100%`).
- **Mono**: `IBM Plex Mono` 400/500/600 for kickers, nav, metadata, code, captions, and `● masushi.dev`.
- **Critical preloads**: `fraunces-latin-600-normal.woff2` and `ibm-plex-sans-latin-400-normal.woff2`.

| Element | Font | Size | Line-Height | Tracking / Measure |
| --- | --- | --- | --- | --- |
| Home H1 | Fraunces 600 | `clamp(1.95rem, 6vw, 3.6rem)` | `1.08` | `-0.02em` |
| Page / Post H1 | Fraunces 600 | `clamp(1.75rem, 5vw, 3rem)` | `1.08` | `-0.02em` |
| Prose H2 / H3 | Fraunces 600 | `1.7rem` / `1.25rem` | `1.20` | `-0.02em` |
| Card Title | Fraunces 600 | `1.48rem` | `1.20` | `-0.02em` |
| Lede / Body Prose | IBM Plex Sans 400 | `1.06rem` / `1.05rem` | `1.70` / `1.78` | `56ch` / `44rem` col (~66ch) |
| Blockquote | Fraunces 400 Italic | `1.22rem` | `1.55` | `4px` vermilion left bar |
| Code Block | IBM Plex Mono 400 | `0.86rem` | `1.65` | Horizontal scroll inside `<pre>` |
| Kicker / Meta / Caption | IBM Plex Mono 500 | `0.76rem`–`0.78rem` | `1.50` | `0.14em` uppercase on kickers |

---

## 3. Spacing Scale & Textures

- **Container (`--wrap`)**: `min(68rem, calc(100% - 2.5rem))` (`calc(100% - 1.5rem)` below `34rem`).
- **Rhythm**: `0.5rem` (tight/tags), `0.85rem–1rem` (control/prose gap), `1.25rem–1.75rem` (card/plate inset), `2.25rem–2.75rem` (section dividers & page top), `3.25rem–3.75rem` (desktop rail-to-content gap), `4.5rem` (page bottom).
- **Ornaments**: Subtle fixed SVG `feTurbulence` paper grain (`0.038` light / `0.045` dark), CSS tick-marked `.riso-ruler`, twin `+ +` `.reg-pair` crosshairs, and `6px` halftone dot callout headers.

---

## 4. Motion Table

| Interaction | Properties | Duration & Easing | `prefers-reduced-motion: reduce` |
| --- | --- | --- | --- |
| Nav & card link underline | `transform: scaleX` / `background-size` | `280ms cubic-bezier(0.22, 1, 0.36, 1)` | Instant (`0.01ms`) |
| Card plate & CTA offset lift | `transform: translate(-2px,-2px)`, `box-shadow` | `160–280ms cubic-bezier(0.22, 1, 0.36, 1)` | Instant (`0.01ms`) |
| Theme toggle & Copy button | `background`, `color`, `box-shadow` | `160ms cubic-bezier(0.22, 1, 0.36, 1)` | Instant (`0.01ms`) |
| 404 doorway illustration | `opacity`, `translateY(10px → 0)` | `300ms cubic-bezier(0.22, 1, 0.36, 1)` | Disabled (static final state) |
| Smooth anchor scroll | `scroll-behavior` | Native smooth | `scroll-behavior: auto` |

---

## 5. Page Structure, Navigation & Logo

- **Logo (`v1`, recommended & wired)**: Outlined Fraunces 600 `"masushi"` + vermilion doorway glyph with misregistered ink keyline + vermilion dot + `+` ([`BrandMark.astro`](../../src/components/BrandMark.astro), [`public/favicon.svg`](../../public/favicon.svg)). Alternatives `v2` (monogram stamp seal) and `v3` (IBM Plex Mono + `+ +`) are archived in `design/round-2/logos/` with `comparison.html` / `comparison.png`.
- **Global Chrome**: Skip link (`#content`) → sticky masthead (`BrandMark`, `Blog` & `About` mono nav with `aria-current="page"`, square ink `ThemeToggle`) → `<main id="content">` → footer (`● masushi.dev` vermilion-dot stamp, social links, LinkedIn TODO, `/rss.xml` styled via `public/rss.xsl`, © year).
- **Home (`/`)**: Asymmetric split hero (headline + vermilion-shadowed colophon card) → `.riso-ruler` → Latest essays (`PostCard` with printed-plate thumbnails) or dashed empty state.
- **Blog & Tags (`/blog`, `/blog/tags/[tag]`)**: Sticky left index rail (title, description, tag index) + right `PostCard` feed; tag pages show back link, tag heading, ruler, and filtered feed.
- **Post (`/blog/[slug]`)**: Sticky left colophon rail (`← All essays`, published/updated dates, reading time, draft badge, tags) + right `44rem` reading column (`Plate` 1200×630 hero cover, prose with auto-numbered `Fig. N` figures, scrollable ledger tables, Shiki two-ink listings + copy button, blockquotes, GFM footnotes, canonical URL footer plate, newer/older prev-next nav). OG image uses the post’s `hero.png` directly when present, otherwise Satori Riso template (`src/lib/og.ts`).
- **About (`/about`)**: Asymmetric dossier (colophon + social channels left; bio copy right).
- **404 (`/404`, `noindex`)**: Split layout with `Error 404 · Gate Closed` message + vermilion return button left, closed vermilion doorway gate SVG plate right.
