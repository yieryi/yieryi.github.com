const ogByCategory: Record<string, string> = {
  Cesium: '/studio/earth.webp',
  GIS: '/studio/map.webp',
  前端工程: '/studio/glass.webp',
  'Frontend Engineering': '/studio/glass.webp',
};

export function ogImageForCategory(category?: string): string {
  if (!category) return '/studio/glass.webp';
  return ogByCategory[category] ?? '/studio/glass.webp';
}