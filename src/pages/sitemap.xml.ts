import { getPosts } from '../lib/blog';
import { absolute } from '../lib/schema';

export async function GET() {
  const posts = await getPosts();
  const newest = posts[0] && (posts[0].data.updated ?? posts[0].data.date);
  const urls: { path: string; modified?: Date }[] = [
    { path: '/' },
    { path: '/blog', modified: newest },
    { path: '/contacto' },
    ...posts.map((p) => ({ path: `/blog/${p.id}`, modified: p.data.updated ?? p.data.date })),
  ];
  const body = urls
    .map(({ path, modified }) => {
      const lastmod = modified ? `<lastmod>${modified.toISOString().slice(0, 10)}</lastmod>` : '';
      return `<url><loc>${absolute(path)}</loc>${lastmod}</url>`;
    })
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
