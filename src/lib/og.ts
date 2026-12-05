import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { clampText } from './format';

interface OgFont {
  name: string;
  data: Buffer;
  weight: 500 | 600;
  style: 'normal';
}

interface OgNode {
  type: 'div';
  props: {
    style: Record<string, string | number>;
    children?: string | OgNode | Array<string | OgNode>;
  };
}

let fontsPromise: Promise<OgFont[]> | undefined;

async function loadFonts(): Promise<OgFont[]> {
  fontsPromise ??= (async () => {
    const dir = join(process.cwd(), 'src/assets/fonts/og');
    const [fraunces600, plexMono500] = await Promise.all([
      readFile(join(dir, 'Fraunces-600.ttf')),
      readFile(join(dir, 'IBMPlexMono-Medium.ttf')),
    ]);
    return [
      { name: 'Fraunces', data: fraunces600, weight: 600, style: 'normal' },
      { name: 'IBM Plex Mono', data: plexMono500, weight: 500, style: 'normal' },
    ];
  })();
  return fontsPromise;
}

function box(
  style: Record<string, string | number>,
  children?: string | OgNode | Array<string | OgNode>,
): OgNode {
  return { type: 'div', props: { style, children } };
}

export function ogFooter(tags: readonly string[]): string {
  const labels = tags.map((tag) => tag.trim()).filter(Boolean);
  return clampText(['masushi.dev', ...labels].join(' · '), 90);
}

export function pngBytes(png: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(png.byteLength);
  new Uint8Array(copy).set(png);
  return copy;
}

export async function renderOgImage(input: {
  title: string;
  footer?: string;
  kicker?: string;
}): Promise<Uint8Array> {
  const title = clampText(input.title, 120);
  const kicker = (input.kicker ?? 'AGENTIC ENGINEERING').toUpperCase();
  const footer = input.footer ?? 'masushi.dev';
  const fontSize = title.length > 80 ? 48 : title.length > 52 ? 56 : 64;

  // Build 4x3 halftone-inspired ledger block matrix on the right (echoing Riso Ledger covers)
  const matrixCells: OgNode[] = [];
  for (let row = 0; row < 4; row++) {
    const cells: OgNode[] = [];
    for (let col = 0; col < 3; col++) {
      const overprint = (row >= 1 && col === 2) || (row === 3 && col === 1);
      cells.push(
        box({
          width: '74px',
          height: '44px',
          border: '2px solid #14110F',
          backgroundColor: overprint ? '#7A271B' : row + col === 0 ? '#DDD4C3' : '#C9BFB0',
          boxShadow: overprint ? '4px 4px 0 #E8452C' : 'none',
        }),
      );
    }
    matrixCells.push(
      box(
        {
          display: 'flex',
          flexDirection: 'row',
          gap: '10px',
        },
        cells,
      ),
    );
  }

  // Build ruler tick marks
  const ticks: OgNode[] = [];
  for (let i = 0; i < 24; i++) {
    ticks.push(
      box({
        width: '2px',
        height: i % 4 === 0 ? '14px' : '8px',
        backgroundColor: '#14110F',
      }),
    );
  }

  const markup = box(
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'row',
      backgroundColor: '#F2EBDD',
      color: '#14110F',
      position: 'relative',
      boxSizing: 'border-box',
    },
    [
      // Left 50%: kicker, Fraunces 600 title, bottom ● masushi.dev tag
      box(
        {
          width: '610px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px 36px 48px 56px',
          boxSizing: 'border-box',
        },
        [
          box(
            {
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            },
            [
              box(
                {
                  fontFamily: 'IBM Plex Mono',
                  fontSize: 17,
                  fontWeight: 500,
                  letterSpacing: '0.14em',
                  color: '#E8452C',
                },
                kicker,
              ),
              box(
                {
                  fontFamily: 'Fraunces',
                  fontSize,
                  fontWeight: 600,
                  lineHeight: 1.07,
                  letterSpacing: '-0.02em',
                  color: '#14110F',
                },
                title,
              ),
            ],
          ),
          box(
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '12px',
            },
            [
              box({
                width: '13px',
                height: '13px',
                borderRadius: '999px',
                backgroundColor: '#E8452C',
              }),
              box(
                {
                  fontFamily: 'IBM Plex Mono',
                  fontSize: 20,
                  fontWeight: 500,
                  letterSpacing: '0.04em',
                  color: '#14110F',
                },
                footer,
              ),
            ],
          ),
        ],
      ),

      // Right 50%: Riso press plate illustration (registration +, doorway gate, matrix, ruler, stamp seal)
      box(
        {
          width: '590px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 56px 52px 24px',
          backgroundColor: '#ECE4D3',
          borderLeft: '1px solid rgba(20, 17, 15, 0.12)',
          boxSizing: 'border-box',
        },
        [
          // Top-right twin registration marks (+ +)
          box(
            {
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: '18px',
              fontFamily: 'IBM Plex Mono',
              fontSize: 28,
              fontWeight: 500,
            },
            [
              box({ color: '#14110F' }, '+'),
              box({ color: '#E8452C' }, '+'),
            ],
          ),

          // Middle: Vermilion doorway portal + 4x3 halftone grid block
          box(
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '28px',
            },
            [
              // Vermilion doorway gate motif
              box(
                {
                  width: '124px',
                  height: '248px',
                  display: 'flex',
                  flexDirection: 'column',
                  borderTop: '24px solid #E8452C',
                  borderLeft: '24px solid #E8452C',
                  borderRight: '24px solid #E8452C',
                  backgroundColor: '#F2EBDD',
                  boxShadow: '-5px -5px 0 rgba(20, 17, 15, 0.2)',
                },
                [],
              ),
              // 4x3 sealed block grid
              box(
                {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                },
                matrixCells,
              ),
            ],
          ),

          // Bottom: Tick ruler + vermilion concentric stamp seal
          box(
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
            },
            [
              box(
                {
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-end',
                  gap: '12px',
                  borderBottom: '2px solid #14110F',
                  paddingBottom: '2px',
                },
                ticks,
              ),
              box(
                {
                  width: '64px',
                  height: '64px',
                  borderRadius: '999px',
                  border: '4px solid #E8452C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                [
                  box(
                    {
                      width: '38px',
                      height: '38px',
                      borderRadius: '999px',
                      border: '2px solid #E8452C',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    },
                    [
                      box({
                        width: '10px',
                        height: '10px',
                        borderRadius: '999px',
                        backgroundColor: '#E8452C',
                      }),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    ],
  );

  const svg = await satori(markup as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: await loadFonts(),
  });

  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
