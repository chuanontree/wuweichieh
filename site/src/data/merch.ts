import type { ImageMetadata } from 'astro';

// 放圖方式：src/assets/merch/<分類>-<編號>.png，同一件多張圖用 -1、-2 …（例如 apparel-01-1.png 正面、apparel-01-2.png 背面）
// 商品圖統一格式：1600×1600 透明底 PNG，商品置中、約佔畫面 84%。
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/merch/*.{jpg,png}', { eager: true });

// 每件商品的名稱與尺寸（key 為「分類-編號」）
// 顏色款：檔名加 @色名，例如 charm-01@rose.png；colors 的順序就是頁面上的順序，第一個為預設
type Color = { slug: string; name: string; hex: string; mat?: { metal: number[]; enamel?: number[] } };
const SILVER = [0.83, 0.86, 0.89], GOLDM = [1.0, 0.76, 0.33];
const BS = { slug: 'blacksilver', name: '黑銀', hex: 'linear-gradient(135deg,#161616 50%,#C9C9C9 50%)', mat: { metal: SILVER, enamel: [0.013, 0.013, 0.013] } };
const RS = { slug: 'redsilver', name: '紅銀', hex: 'linear-gradient(135deg,#A8202A 50%,#C9C9C9 50%)', mat: { metal: SILVER, enamel: [0.42, 0.012, 0.02] } };
const WG = { slug: 'whitegold', name: '白金', hex: 'linear-gradient(135deg,#F0EEE8 50%,#C9A54A 50%)', mat: { metal: GOLDM, enamel: [0.86, 0.85, 0.8] } };
const SV = { slug: 'silver', name: '銀', hex: 'linear-gradient(135deg,#EDEDED,#9A9A9A)' };
const GD = { slug: 'gold', name: '金', hex: 'linear-gradient(135deg,#F1D78A,#A9802F)' };
const ENAMEL = (first: Color) => [first, ...[BS, RS, WG].filter((c) => c !== first)];
export const MERCH_META: Record<string, { name: string; size?: string; colors?: Color[]; views?: string[]; model?: string; models?: { label: string; src: string }[] }> = {
  'charm-01': {
    name: 'FIF 布偶吊飾',
    size: '約 8 × 6 × 2.5 cm',
    colors: [
      { slug: 'rose', name: '乾燥玫瑰', hex: '#C9A3A4' },
      { slug: 'haze', name: '霧霾藍', hex: '#9AAAB8' },
      { slug: 'sage', name: '鼠尾草綠', hex: '#A3B0A0' },
      { slug: 'oat', name: '燕麥奶茶', hex: '#CDB9A5' },
      { slug: 'lilac', name: '灰紫', hex: '#ACA3B6' },
      { slug: 'mustard', name: '霧芥黃', hex: '#C8BD96' },
    ],
  },
  'accessory-01': { name: 'FIF 花瓶絲巾釦＋吊墜 Vase Scarf Clip & Pendant', colors: [BS], models: [{ label: '合體', src: 'merch-vase-on.glb' }, { label: '分開', src: 'merch-vase-off.glb' }] },
  'accessory-02': { name: 'FIF 徽章戒 Medal Ring', colors: ENAMEL(RS), model: 'merch-ring-03.glb' },
  'accessory-03': { name: '戒指 06', colors: ENAMEL(WG) },
  'accessory-05': { name: 'FIF 盾牌戒 Shield Ring', colors: ENAMEL(RS), model: 'merch-ring-13.glb' },
  'accessory-06': { name: '戒指 13', colors: [SV, GD] },
  'accessory-07': { name: '頸飾 03', colors: [SV, GD] },
  'accessory-08': { name: '頸飾 09', colors: [BS] },
  'accessory-09': { name: 'FIF 手鐲 Bracelet', colors: ENAMEL(BS), model: 'merch-bracelet.glb' },
  'apparel-01': { name: 'FIF 黑色長袖款', views: ['正面', '背面'] },
};

export const MERCH_GROUPS = [
  { key: 'apparel', zh: '衣服', en: 'Apparel' },
  { key: 'accessory', zh: '飾品', en: 'Accessories' },
  { key: 'charm', zh: '吊飾', en: 'Charms' },
] as const;

const entries = Object.entries(files)
  .map(([p, m]) => {
    const f = p.split('/').pop()!.replace(/\.(jpg|png)$/, '');
    const mm = /^([a-z]+)-(\d+)(?:-(\d+))?(?:@([a-z]+))?$/.exec(f);
    return mm ? { group: mm[1], key: `${mm[1]}-${mm[2]}`, view: Number(mm[3] ?? 1), color: mm[4], image: m.default } : null;
  })
  .filter(Boolean) as { group: string; key: string; view: number; color?: string; image: ImageMetadata }[];

export const MERCH = MERCH_GROUPS.map((g) => {
  const keys = [...new Set(entries.filter((e) => e.group === g.key).map((e) => e.key))].sort();
  return {
    ...g,
    items: keys.map((k, i) => {
      const meta = MERCH_META[k];
      const all = entries.filter((e) => e.key === k);
      const colors = (meta?.colors ?? [])
        .map((c) => ({ ...c, image: all.find((e) => e.color === c.slug)?.image }))
        .filter((c) => c.image) as (Color & { image: ImageMetadata })[];
      const imgs = colors.length ? [colors[0].image] : all.filter((e) => !e.color).sort((a, b) => a.view - b.view).map((e) => e.image);
      const views = imgs.length > 1 ? imgs.map((_, vi) => meta?.views?.[vi] ?? `圖 ${vi + 1}`) : [];
      return { id: meta?.name ?? `${g.zh} ${String(i + 1).padStart(2, '0')}`, size: meta?.size, image: imgs[0], images: imgs, colors, views, model: meta?.model, models: meta?.models ?? (meta?.model ? [{ label: '', src: meta.model }] : []) };
    }),
  };
}).filter((g) => g.items.length);
