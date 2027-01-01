import { getCollection } from 'astro:content';

/** Artículos publicados, del más nuevo al más antiguo. */
export async function getPosts() {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

const format = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' });

export const formatDate = (date: Date) => format.format(date);
