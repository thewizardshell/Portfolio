import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.webp', { eager: true });

/** Imagen de src/assets a partir de la ruta escrita en los JSON de src/data. */
export function image(path: string): ImageMetadata {
  const file = files[`../assets/${path}`];
  if (!file) throw new Error(`Image not found: src/assets/${path}`);
  return file.default;
}
