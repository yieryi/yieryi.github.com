import { getCollection, type CollectionEntry } from 'astro:content';
import { localizePath, type Lang } from '../i18n/utils';
import { tagLabel } from '../i18n/tags';

export type Project = CollectionEntry<'projects'> | CollectionEntry<'projectsEn'>;
export const isPublished = ({ data }: { data: { draft: boolean } }) => !data.draft;
export function byOrder(a: { id: string; order: number }, b: { id: string; order: number }) {
  return a.order - b.order || a.id.localeCompare(b.id, 'en');
}

// Chinese front matter owns publication, ordering and cover for both locales.
export async function projectsFor(lang: Lang): Promise<Project[]> {
  const originals = await getCollection('projects', isPublished);
  const translations = new Map(
    (lang === 'en' ? await getCollection('projectsEn', isPublished) : []).map((entry) => [
      entry.id,
      entry,
    ]),
  );
  return originals
    .map((original) => {
      const translated = translations.get(original.id);
      const data = original.data;
      if (lang === 'zh') return original;
      return {
        ...(translated ?? original),
        data: {
          ...data,
          title: translated?.data.title ?? data.titleEn ?? data.title,
          summary: translated?.data.summary ?? data.summaryEn ?? data.summary,
          titleEn: undefined,
          summaryEn: undefined,
          stack: translated?.data.stack.length ? translated.data.stack : data.stack,
          category: translated?.data.category ?? data.category,
          url: translated?.data.url ?? data.url,
          github: translated?.data.github ?? data.github,
        },
      };
    })
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id, 'en'));
}

const presets: Record<string, string> = {
  engine: '/studio/earth.webp',
  map: '/studio/map.webp',
  gis: '/studio/terrain.svg',
  data: '/studio/glass.webp',
};
export function coverFor(cover: string) {
  return presets[cover] ?? cover;
}

export function projectInfo({ id, data }: Project, lang: Lang) {
  return {
    id,
    title: data.title,
    description: data.summary,
    cover: coverFor(data.cover),
    href: localizePath('/work/' + id + '/', lang),
    order: data.order,
    featured: data.featured,
    tags: [...(data.category ? [data.category] : []), ...data.stack],
  };
}

export function appInfo({ id, data }: CollectionEntry<'apps'>, lang: Lang) {
  const en = lang === 'en';
  const href = data.shader
    ? localizePath('/lab/shaders/' + id + '/', lang)
    : ((en ? data.urlEn : undefined) ?? data.url!);
  return {
    id,
    href,
    title: en ? (data.titleEn ?? data.title) : data.title,
    description: en ? (data.descriptionEn ?? data.description) : data.description,
    category: en ? (data.categoryEn ?? data.category) : data.category,
    tags: data.tags.map((tag) => tagLabel(tag, lang)),
    cover: data.cover,
    order: data.order,
    featured: data.featured,
    github: data.github,
    status: data.status,
  };
}

export async function appsFor(lang: Lang) {
  const entries = await getCollection('apps', isPublished);
  return entries.map((entry) => appInfo(entry, lang)).sort(byOrder);
}
