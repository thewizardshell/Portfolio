import site from '../data/site.json';
import profile from '../data/profile.json';
import social from '../data/social.json';

const PERSON = `${site.url}/#persona`;
const WEBSITE = `${site.url}/#sitio`;

export const absolute = (path: string) => new URL(path, site.url).href.replace(/\/$/, '');

/** Datos estructurados de la persona y del sitio, presentes en todas las páginas. */
export const baseSchema = (portrait: string) => [
  {
    '@type': 'Person',
    '@id': PERSON,
    name: profile.name,
    alternateName: [profile.fullName, 'vctroa'],
    url: site.url,
    image: absolute(portrait),
    jobTitle: profile.jobTitle,
    description: profile.about.lead,
    worksFor: { '@type': 'Organization', name: profile.worksFor },
    alumniOf: { '@type': 'CollegeOrUniversity', name: profile.alumniOf },
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.location.city,
      addressCountry: profile.location.country,
    },
    knowsAbout: profile.knowsAbout,
    sameAs: social.map((s) => s.href),
  },
  {
    '@type': 'WebSite',
    '@id': WEBSITE,
    url: site.url,
    name: site.name,
    inLanguage: site.lang,
    publisher: { '@id': PERSON },
  },
];

export const pageSchema = (type: string, path: string, name: string, description: string) => ({
  '@type': type,
  '@id': absolute(path),
  url: absolute(path),
  name,
  description,
  inLanguage: site.lang,
  isPartOf: { '@id': WEBSITE },
  ...(type === 'ProfilePage' ? { mainEntity: { '@id': PERSON } } : { about: { '@id': PERSON } }),
});

export const postSchema = (post: {
  path: string;
  title: string;
  description: string;
  image: string;
  date: Date;
  updated?: Date;
  tags: string[];
}) => ({
  '@type': 'BlogPosting',
  '@id': `${absolute(post.path)}#articulo`,
  mainEntityOfPage: absolute(post.path),
  headline: post.title,
  description: post.description,
  image: absolute(post.image),
  datePublished: post.date.toISOString(),
  dateModified: (post.updated ?? post.date).toISOString(),
  keywords: post.tags,
  inLanguage: site.lang,
  author: { '@id': PERSON },
  publisher: { '@id': PERSON },
  isPartOf: { '@id': WEBSITE },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absolute(item.path),
  })),
});
