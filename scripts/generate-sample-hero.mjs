import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#efe8dc"/>
  <rect width="36" height="900" fill="#7a3018"/>
  <circle cx="1240" cy="280" r="210" fill="#e4d5c6"/>
  <circle cx="1240" cy="280" r="92" fill="#f7f1e8"/>
  <rect x="160" y="620" width="560" height="22" fill="#1c1915"/>
  <rect x="160" y="666" width="300" height="22" fill="#7a3018"/>
</svg>`;

const output = fileURLToPath(new URL('../src/content/blog/hero.png', import.meta.url));
await sharp(Buffer.from(svg)).png().toFile(output);
