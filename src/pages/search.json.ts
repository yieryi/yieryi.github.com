import { site } from '../data/site';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { postTitle, postDescription, postCategory } from '../utils/content';
import { localizePath } from '../i18n/utils';
import { tagLabel } from '../i18n/tags';

import { projectsFor, projectInfo, appsFor } from '../utils/catalog';
export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const postEntries = (['zh', 'en'] as const).flatMap((lang) =>
    posts.map((post) => {
      const category = postCategory(post, lang);
      return {
        lang,
        title: postTitle(post, lang),
        description: postDescription(post, lang),
        href: localizePath(`/writing/${post.id}/`, lang),
        type: 'article' as const,
        date: post.data.date.toISOString().slice(0, 10),
        tags: [
          category,
          ...post.data.tags
            .filter((tag) => tag !== post.data.category)
            .map((tag) => tagLabel(tag, lang)),
        ],
      };
    }),
  );

  const projectEntries = (
    await Promise.all(
      (['zh', 'en'] as const).map(async (lang) => {
        const projects = (await projectsFor(lang)).map((p) => projectInfo(p, lang));
        const apps = (await appsFor(lang)).map((app) => ({
          ...app,
          tags: [app.category, ...app.tags],
        }));
        return [...projects, ...apps].map(({ title, description, href, tags }) => ({
          lang,
          title,
          description,
          href,
          tags,
          type: 'project' as const,
        }));
      }),
    )
  ).flat();

  const pageEntries = [
    {
      lang: 'zh' as const,
      title: '首页',
      description: site.description,
      href: '/',
      type: 'page' as const,
      tags: ['WANGKANG'],
    },
    {
      lang: 'en' as const,
      title: 'Home',
      description: site.descriptionEn,
      href: '/en/',
      type: 'page' as const,
      tags: ['WANGKANG'],
    },
    {
      lang: 'zh' as const,
      title: 'Lab · 空间计算小工具',
      description: '坐标转换、瓦片计算与 Cesium 示例索引。',
      href: '/lab/',
      type: 'page' as const,
      tags: ['坐标转换', '瓦片', 'Cesium'],
    },
    {
      lang: 'en' as const,
      title: 'Lab · Spatial utilities',
      description: 'Coordinate conversion, tile math and a Cesium demo index.',
      href: '/en/lab/',
      type: 'page' as const,
      tags: ['Coordinate', 'Tile', 'Cesium'],
    },
    {
      lang: 'zh' as const,
      title: 'Downloads · 资源下载',
      description: '示例数据、演示视频与工具资源。',
      href: '/downloads/',
      type: 'page' as const,
      tags: ['下载', '示例数据', '工具'],
    },
    {
      lang: 'en' as const,
      title: 'Downloads · Resources',
      description: 'Sample data, demo videos and tools.',
      href: '/en/downloads/',
      type: 'page' as const,
      tags: ['Downloads', 'Sample data', 'Tools'],
    },
    {
      lang: 'zh' as const,
      title: 'About · 关于王康',
      description: site.description,
      href: '/about/',
      type: 'page' as const,
      tags: ['方向', 'GitHub'],
    },
    {
      lang: 'en' as const,
      title: 'About · Wang Kang',
      description: site.descriptionEn,
      href: '/en/about/',
      type: 'page' as const,
      tags: ['Focus', 'GitHub'],
    },
  ];

  const items = [...postEntries, ...projectEntries, ...pageEntries];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
