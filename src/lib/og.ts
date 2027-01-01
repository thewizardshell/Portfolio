import { createRequire } from 'node:module';
import { join } from 'node:path';
import type * as Canvas from '@napi-rs/canvas';
import { BAYER, INK, PAPER, rgba } from '../scripts/draw.js';
import { COVER_SIZE, renderCover } from '../scripts/covers.js';
import profile from '../data/profile.json';
import site from '../data/site.json';

/** El módulo es nativo: se carga desde node_modules en tiempo de ejecución para que Vite no lo empaquete. */
const require = createRequire(join(process.cwd(), 'package.json'));
const { createCanvas, GlobalFonts, loadImage }: typeof Canvas = require('@napi-rs/canvas');

GlobalFonts.registerFromPath(
  join(process.cwd(), 'node_modules/@fontsource/gelasio/files/gelasio-latin-400-normal.woff2'),
  'Gelasio',
);

const WIDTH = 1200;
const HEIGHT = 630;
const css = (c: number[]) => `rgb(${c.join(',')})`;

/** Parte un texto en líneas que caben en `max` píxeles. */
function wrap(c: Canvas.SKRSContext2D, text: string, max: number) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(next).width <= max) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

/** El pulpo de la portada tramado a media resolución, alineado a la derecha. */
async function octopus() {
  const w = 400;
  const h = HEIGHT / 2;
  const canvas = createCanvas(w, h);
  const c = canvas.getContext('2d');
  const picture = await loadImage(join(process.cwd(), 'src/assets/pulpo.webp'));
  const scale = h / picture.height;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.drawImage(picture, w - picture.width * scale, 0, picture.width * scale, h);
  const out = c.getImageData(0, 0, w, h);
  const buf = new Uint32Array(out.data.buffer);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const p = i * 4;
      const light = (0.2126 * out.data[p] + 0.7152 * out.data[p + 1] + 0.0722 * out.data[p + 2]) / 255;
      buf[i] = (0.75 - light) * 1.75 > BAYER[(y & 7) * 8 + (x & 7)] ? rgba(INK) : rgba(PAPER);
    }
  c.putImageData(out, 0, 0);
  return canvas;
}

function coverArt(name: string) {
  const canvas = createCanvas(COVER_SIZE, COVER_SIZE);
  const c = canvas.getContext('2d');
  const out = c.createImageData(COVER_SIZE, COVER_SIZE);
  renderCover(name, c, new Uint32Array(out.data.buffer), 2);
  c.putImageData(out, 0, 0);
  return canvas;
}

/** Imagen de 1200x630 para compartir: título a la izquierda e ilustración a la derecha. */
export async function renderOg(title: string, cover?: string) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const c = canvas.getContext('2d');
  c.fillStyle = css(PAPER);
  c.fillRect(0, 0, WIDTH, HEIGHT);
  c.imageSmoothingEnabled = false;
  if (cover) c.drawImage(coverArt(cover), WIDTH - 484, 95, 440, 440);
  else c.drawImage(await octopus(), WIDTH - 800, 0, 800, HEIGHT);

  const max = cover ? 610 : 480;
  let size = 92;
  let lines: string[];
  do {
    size -= 4;
    c.font = `${size}px Gelasio`;
    lines = wrap(c, title, max);
  } while (size > 40 && (lines.length * size * 1.08 > 400 || lines.some((l) => c.measureText(l).width > max)));
  c.fillStyle = css(INK);
  c.textBaseline = 'top';
  lines.forEach((line, i) => c.fillText(line, 64, 72 + i * size * 1.08));
  c.font = '30px Gelasio';
  c.fillText(`${profile.name}, ${profile.jobTitle}`, 64, 500);
  c.fillText(new URL(site.url).host, 64, 542);
  return canvas.toBuffer('image/png');
}
