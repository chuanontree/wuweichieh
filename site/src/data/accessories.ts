import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/accessories/*.jpg', { eager: true });

export const GROUPS = [
  { key: 'ring', zh: '戒指', en: 'Rings' },
  { key: 'neck', zh: '頸飾', en: 'Necklaces & Pendants' },
  { key: 'wrist', zh: '腕飾', en: 'Bracelets & Cuffs' },
  { key: 'other', zh: '其他', en: 'Others' },
] as const;

// 有正式名稱的款式（檔名 → 名稱）；沒列的用「分類 編號」
const NAMES: Record<string, string> = {
  'ring-02': 'FIF 花瓶絲巾釦＋吊墜 Vase Scarf Clip & Pendant',
  'ring-03': 'FIF 徽章戒 Medal Ring',
  'ring-12': 'FIF 盾牌戒 Shield Ring',
  'wrist-03': 'FIF 手鐲 Bracelet',
};

export const ACCESSORIES = GROUPS.map((g) => ({
  ...g,
  items: Object.entries(files)
    .filter(([p]) => p.includes(`/${g.key}-`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, m], i) => ({ id: NAMES[p.split('/').pop()!.replace('.jpg', '')] ?? `${g.zh} ${String(i + 1).padStart(2, '0')}`, image: m.default, file: p })),
}));
