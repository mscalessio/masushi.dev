<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="/rss/channel/title"/> — RSS Feed</title>
        <style>
          :root {
            --bg: #F2EBDD;
            --surface: #EAE1CF;
            --ink: #14110F;
            --muted: #6B6257;
            --line: rgba(20, 17, 15, 0.24);
            --verm: #E8452C;
            --accent: #B82B16;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #14110F;
              --surface: #1E1A16;
              --ink: #F2EBDD;
              --muted: #B8AFA0;
              --line: rgba(242, 235, 221, 0.24);
              --verm: #E8452C;
              --accent: #F3634C;
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: var(--bg);
            color: var(--ink);
            font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
            line-height: 1.65;
          }
          .wrap { width: min(50rem, calc(100% - 2rem)); margin: 0 auto; padding: 2.5rem 0 4rem; }
          .notice {
            padding: 0.85rem 1rem;
            border: 1.25px solid var(--ink);
            border-left: 4px solid var(--verm);
            background: var(--surface);
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.82rem;
            color: var(--muted);
            margin-bottom: 2rem;
          }
          .notice strong { color: var(--ink); }
          .kicker {
            margin: 0 0 0.5rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.76rem;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--accent);
          }
          h1 {
            margin: 0 0 0.6rem;
            font-family: Georgia, 'Times New Roman', serif;
            font-size: clamp(1.9rem, 4.5vw, 2.75rem);
            letter-spacing: -0.02em;
            line-height: 1.1;
          }
          .desc { margin: 0; color: var(--muted); }
          .ruler {
            height: 10px;
            margin: 2rem 0 1.5rem;
            border-bottom: 1.25px solid var(--ink);
            background-image: repeating-linear-gradient(to right, var(--ink) 0 1px, transparent 1px 12px);
            background-size: 100% 6px;
            background-position: bottom left;
            background-repeat: no-repeat;
            opacity: 0.7;
          }
          .items { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.4rem; }
          .item { padding-bottom: 1.4rem; border-bottom: 1px solid var(--line); }
          .item-date {
            margin: 0 0 0.25rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.76rem;
            color: var(--muted);
          }
          .item h2 {
            margin: 0 0 0.4rem;
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 1.35rem;
            line-height: 1.22;
          }
          .item h2 a { color: var(--ink); text-decoration: none; border-bottom: 2px solid transparent; }
          .item h2 a:hover { border-bottom-color: var(--verm); }
          .item p { margin: 0; color: var(--muted); font-size: 0.95rem; }
          .empty {
            padding: 1.25rem;
            border: 1px dashed var(--ink);
            background: var(--surface);
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.85rem;
            color: var(--muted);
          }
          footer {
            margin-top: 2.5rem;
            padding-top: 1.25rem;
            border-top: 1.25px solid var(--ink);
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.75rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.82rem;
          }
          .stamp { display: inline-flex; align-items: center; gap: 0.45rem; }
          .dot { width: 9px; height: 9px; border-radius: 999px; background: var(--verm); display: inline-block; }
          a { color: var(--accent); }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="notice">
            <strong>RSS 2.0 Feed</strong> — Copy this URL into your feed reader to subscribe to <xsl:value-of select="/rss/channel/title"/>.
          </div>
          <p class="kicker">Riso Ledger · Feed + +</p>
          <h1><xsl:value-of select="/rss/channel/title"/></h1>
          <p class="desc"><xsl:value-of select="/rss/channel/description"/></p>
          <div class="ruler"></div>
          <xsl:choose>
            <xsl:when test="count(/rss/channel/item) = 0">
              <p class="empty">No published essays in the feed yet.</p>
            </xsl:when>
            <xsl:otherwise>
              <ol class="items">
                <xsl:for-each select="/rss/channel/item">
                  <li class="item">
                    <p class="item-date"><xsl:value-of select="pubDate"/></p>
                    <h2>
                      <a>
                        <xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute>
                        <xsl:value-of select="title"/>
                      </a>
                    </h2>
                    <p><xsl:value-of select="description"/></p>
                  </li>
                </xsl:for-each>
              </ol>
            </xsl:otherwise>
          </xsl:choose>
          <footer>
            <span class="stamp"><span class="dot"></span>masushi.dev</span>
            <a>
              <xsl:attribute name="href"><xsl:value-of select="/rss/channel/link"/></xsl:attribute>
              Return to site →
            </a>
          </footer>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
