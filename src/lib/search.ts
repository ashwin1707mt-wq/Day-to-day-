import { CATEGORIES, TOOLS } from '@/src/data/toolsCatalog';
import { ToolMeta } from '@/src/types';

export function searchTools(query: string): ToolMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;

  const categoryNameMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    categoryNameMap.set(
      cat.id,
      `${cat.name.en} ${cat.name.ta}`.toLowerCase()
    );
  }

  return TOOLS.filter((tool) => {
    const catText = categoryNameMap.get(tool.category) || '';
    const haystack = [
      tool.name.en,
      tool.name.ta,
      tool.description.en,
      tool.description.ta,
      catText,
      ...tool.keywords,
    ]
      .join(' ')
      .toLowerCase();

    return q.split(/\s+/).every((part) => haystack.includes(part));
  });
}
