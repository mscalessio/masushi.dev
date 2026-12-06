# Media notes: migration of the dev.to and X Articles posts (PEN-10, 6 Dec 2026)

Style: Riso Ledger (paper #F2EBDD, ink #14110F, vermilion #E8452C, Fraunces + IBM Plex Mono, OFL fonts). Covers are 1200x630 (`hero.png`); the 1000x420 masters live outside the repo.

## Covers (all four posts)
New covers, generated on 6 Dec 2026 with the built-in text-to-image tool (no references, no third-party assets, no people, no logos, no text in the visual layer), titled with `covers/make_cover.py`. We own them. The originals were not reused:
- Symphony diary: dev.to cover was an AI isometric factory image carrying a visible Gemini sparkle mark.
- Agent Engineering: X cover was an AI image of a conductor with a visible Gemini sparkle mark.
- Symphony / Rentello: X cover was a Xnapper screenshot (kept as figure 1 and 2 style, see below), not a cover.
- Harness engineering: X cover was a photo of a harnessed horse team that looks like a film still, source and licence unknown. Not reused.

## Figures
| Post | Figure | Origin | Licence |
|---|---|---|---|
| Rentello | 1, 2, 3 | Alessio's own screenshots (Linear, Symphony terminal). Xnapper gradient and watermark cropped away, re-framed on a Riso plate | Own work |
| Rentello | 4, 6 | Alessio's own log images (dark code cards), re-framed on a Riso plate | Own work |
| Rentello | 5 | Architecture diagram redrawn in Riso style from the original (same boxes and labels) | Own work |
| Rentello | 7 | Repository tree redrawn as a Riso code card (same text) | Own work |
| Agent Engineering | git log | Alessio's own terminal screenshot, Xnapper frame cropped, re-framed on a Riso plate | Own work |
| Agent Engineering | 4 tables | The original table screenshots became native Markdown tables (accessible, searchable), same numbers | Own work |

## Dropped
- Agent Engineering had two videos in the X Article: an 8-second clip with a visible Veo mark (AI generated, text only) and a 55-second product walkthrough of unclear origin. Neither is embedded; the X Article keeps them.
- The three code blocks in the X Article (layers, the human/agent loop, the dependency order) are native code blocks.

## Text
Verbatim. Changes are formatting only: Markdown structure rebuilt from the X plain text (headings, lists, bold lead-ins, code), `AGENTS .md` -> `AGENTS.md` style fixes (X autolink artefact), one missing space after a colon. No Immobiliare.it or Pepita details, no company model names (the pieces are about personal projects).
