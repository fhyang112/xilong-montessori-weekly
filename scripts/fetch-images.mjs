import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imagesDir = path.resolve(__dirname, '..', 'public', 'images');
const BASE_URL = 'https://raw.githubusercontent.com/fhyang112/xilong-montessori-weekly/main/public/images';
const FILES = [
  'pouring-water.jpg',
  'metal-insets.jpg',
  'sponge-cleanup.jpg',
  'pink-tower.jpg',
  'cylinder-blocks.jpg',
  'sandpaper-letters.jpg'
];

fs.mkdirSync(imagesDir, { recursive: true });

for (const name of FILES) {
  const dest = path.join(imagesDir, name);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
    continue;
  }
  const url = `${BASE_URL}/${name}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`Fetched ${name} (${buf.length} bytes)`);
}
