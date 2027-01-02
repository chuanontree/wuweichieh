import type { ImageMetadata } from 'astro';

// 放圖方式：把圖片存成 src/assets/merch/<分類>-<編號>.jpg，例如 apparel-01.jpg、accessory-01.jpg、charm-01.jpg
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/merch/*.{jpg,png}', { eager: true });

// 每件商品的名稱與尺寸（檔名不含副檔名）
export const MERCH_META: Record<string, { name: string; size?: string }> = {
  'charm-01': { name: 'FIF 布偶吊飾', size: '約 8 × 6 × 2.5 cm' },
};

export const MERCH_GROUPS = [
  { key: 'apparel', zh: '衣服', en: 'Apparel' },
  { key: 'accessory', zh: '飾品', en: 'Accessories' },
  { key: 'charm', zh: '吊飾', en: 'Charms' },
] as const;

export const MERCH = MERCH_GROUPS.map((g) => ({
  ...g,
  items: Object.entries(files)
    .filter(([p]) => p.includes(`/${g.key}-`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, m], i) => {
      const key = p.split('/').pop()!.replace(/\.(jpg|png)$/, '');
      const meta = MERCH_META[key];
      return { id: meta?.name ?? `${g.zh} ${String(i + 1).padStart(2, '0')}`, size: meta?.size, image: m.default, file: p };
    }),
})).filter((g) => g.items.length);
