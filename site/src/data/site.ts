export const SITE = {
  name: '舛木',
  nameEn: 'CHUANONTREE',
  artist: '武威桀',
  artistEn: 'Wu Wei-Chieh',
  tagline: '介面不只是傳遞情感的通道，它是情感的隱形作者。',
  description: '舛木 chuanontree（武威桀 Wu Wei-Chieh），新媒體藝術家。作品橫跨互動裝置、雕塑、繪畫、影像與飾品設計。',
  email: 'artxwwc@gmail.com',
  instagram: 'chuanontree',
};

export const CATEGORIES: Record<string, { zh: string; en: string }> = {
  installation: { zh: '裝置', en: 'Installation' },
  sculpture: { zh: '雕塑', en: 'Sculpture' },
  painting: { zh: '繪畫', en: 'Painting' },
  video: { zh: '影像', en: 'Video' },
  collaboration: { zh: '合作', en: 'Collaboration' },
  identity: { zh: '識別', en: 'Identity' },
};

export const FEATURED_COUNT = 7;

/** Prefix a site-relative path with the base path. */
export const url = (p = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;
