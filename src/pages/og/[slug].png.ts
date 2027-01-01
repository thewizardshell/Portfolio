import type { APIRoute } from 'astro';
import { getPosts } from '../../lib/blog';
import { renderOg } from '../../lib/og';
import contact from '../../data/contact.json';
import profile from '../../data/profile.json';
import site from '../../data/site.json';

export async function getStaticPaths() {
  const posts = await getPosts();
  return [
    { params: { slug: 'inicio' }, props: { title: profile.name } },
    { params: { slug: 'contacto' }, props: { title: contact.title } },
    { params: { slug: 'blog' }, props: { title: site.pages.blog.heading, cover: posts[0]?.data.cover } },
    ...posts.map((post) => ({
      params: { slug: post.id },
      props: { title: post.data.title, cover: post.data.cover },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderOg(props.title, props.cover)), {
    headers: { 'Content-Type': 'image/png' },
  });
