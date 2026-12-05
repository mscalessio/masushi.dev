import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { clampText } from './format';

type FontWeight = 400 | 600;

interface OgFont {
  name: string;
  data: Buffer;
  weight: FontWeight;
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

function fontPath(weight: FontWeight): string {
  return join(process.cwd(), 'src/assets/fonts', `Newsreader-${weight}.ttf`);
}

async function loadFonts(): Promise<OgFont[]> {
  fontsPromise ??= (async () => {
    const [regular, semibold] = await Promise.all([readFile(fontPath(400)), readFile(fontPath(600))]);
    return [
      { name: 'Newsreader', data: regular, weight: 400, style: 'normal' },
      { name: 'Newsreader', data: semibold, weight: 600, style: 'normal' },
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
  return clampText(['Alessio Masucci', ...labels].join(' · '), 90);
}

export function pngBytes(png: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(png.byteLength);
  new Uint8Array(copy).set(png);
  return copy;
}

export async function renderOgImage(input: { title: string; footer: string; kicker?: string }): Promise<Uint8Array> {
  const title = clampText(input.title, 140);
  const footer = clampText(input.footer, 90);
  const kicker = input.kicker ?? 'masushi.dev';
  const fontSize = title.length > 90 ? 52 : title.length > 60 ? 60 : 68;

  const markup = box(
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      backgroundColor: '#f6f3ec',
      color: '#1c1915',
      fontFamily: 'Newsreader',
      boxSizing: 'border-box',
    },
    [
      box({ width: '20px', height: '100%', backgroundColor: '#7a3018' }),
      box(
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexGrow: 1,
          flexBasis: 0,
          height: '100%',
          boxSizing: 'border-box',
          padding: '64px 72px',
        },
        [
          box({ fontSize: 28, color: '#7a3018', fontWeight: 600 }, kicker),
          box({ fontSize, fontWeight: 600, lineHeight: 1.15 }, title),
          box({ fontSize: 28, color: '#4f493f', fontWeight: 400 }, footer),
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
