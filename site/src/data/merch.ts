import type { ImageMetadata } from 'astro';

// 放圖方式：src/assets/merch/<分類>-<編號>.png，同一件多張圖用 -1、-2 …（例如 apparel-01-1.png 正面、apparel-01-2.png 背面）
// 商品圖統一格式：1600×1600 透明底 PNG，商品置中、約佔畫面 84%。
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/merch/*.{jpg,png}', { eager: true });

// 每件商品的名稱與尺寸（key 為「分類-編號」）
export const MERCH_META: Record<string, { name: string; size?: string }> = {
  'charm-01': { name: 'FIF 布偶吊飾', size: '約 8 × 6 × 2.5 cm' },
  'apparel-01': { name: 'FIF 黑色長袖款' },
};

export const MERCH_GROUPS = [
  { key: 'apparel', zh: '衣服', en: 'Apparel' },
  { key: 'accessory', zh: '飾品', en: 'Accessories' },
  { key: 'charm', zh: '吊飾', en: 'Charms' },
] as const;

const entries = Object.entries(files)
  .map(([p, m]) => {
    const f = p.split('/').pop()!.replace(/\.(jpg|png)$/, '');
    const mm = /^([a-z]+)-(\d+)(?:-(\d+))?$/.exec(f);
    return mm ? { group: mm[1], key: `${mm[1]}-${mm[2]}`, view: Number(mm[3] ?? 1), image: m.default } : null;
  })
  .filter(Boolean) as { group: string; key: string; view: number; image: ImageMetadata }[];

export const MERCH = MERCH_GROUPS.map((g) => {
  const keys = [...new Set(entries.filter((e) => e.group === g.key).map((e) => e.key))].sort();
  return {
    ...g,
    items: keys.map((k, i) => {
      const imgs = entries.filter((e) => e.key === k).sort((a, b) => a.view - b.view).map((e) => e.image);
      const meta = MERCH_META[k];
      return { id: meta?.name ?? `${g.zh} ${String(i + 1).padStart(2, '0')}`, size: meta?.size, image: imgs[0], images: imgs };
    }),
  };
}).filter((g) => g.items.length);
