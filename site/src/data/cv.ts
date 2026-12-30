// 以「展歷與獲獎紀錄.docx」為底。
export type CvItem = { year: string; title: string; kind: string; place?: string };

export const EDUCATION = [
  '國立清華大學 藝術學院學士班 科技藝術組',
  '國立臺北藝術大學 新媒體藝術學系碩士班',
];

export const CV: CvItem[] = [
  { year: '2026', title: '第二屆明維藝新獎 銅獎', kind: '獲獎', place: '台北' },
  { year: '2026', title: '回返 設計聯展', kind: '展覽', place: '桃園高中展藝中心' },
  { year: '2025', title: 'WHATZ ART FAIR 2025', kind: '藝術博覽會', place: '台北' },
  { year: '2025', title: '上癮 個展', kind: '個展', place: '台北' },
  { year: '2024', title: '窗花 聯展', kind: '聯展', place: '台北' },
  { year: '2024', title: 'Acquiring Your Signal 畢業聯展', kind: '聯展', place: '台北' },
  { year: '2024', title: 'Flower is Fragile 個展', kind: '個展', place: '台北' },
  { year: '2024', title: 'Bonny&Read 飾品設計比賽 銀獎', kind: '獲獎', place: '高雄' },
  { year: '2023', title: 'TBA 校園藝術家大使', kind: '藝術家大使' },
  { year: '2023', title: 'Univase 個展', kind: '個展', place: '凌華科技 文化走廊' },
  { year: '2023', title: 'FLOW-ER 個展', kind: '個展', place: '凌華科技 文化走廊' },
  { year: '2021', title: 'ZOO 雙人聯展', kind: '聯展', place: '台北' },
];

export const PRESS = [
  {
    title: '《人機共感》傲嬌的機器與白化的底片－專訪第二屆明維藝新獎得獎者：銀獎陳岳宏、銅獎武威桀',
    media: '非池中藝術網',
    date: '2026-09-02',
    url: 'https://artemperor.tw/focus/7333',
  },
  {
    title: '慢一步的記憶，晚一步的告白——第二屆明維藝新獎銀獎陳岳宏、銅獎武威桀專訪',
    media: '典藏 ARTouch',
    date: '2026-08-04',
    url: 'https://artouch.com/art-views/content-212781.html',
  },
];

export const ABOUT = [
  '武威桀的創作橫跨新媒體藝術、互動裝置、平面繪畫與飾品設計。作品以 FLOW-ER 為核心概念——在社會中以花的姿態自由立足，探索生命流動、慾望與選擇之間的張力。',
  '他慣用雙關語與文字編排作為創作語彙，將個人轉變過程具象化，並深入觀察妥瑞症 TICS 的動態、記憶的模糊、AI 系統的權力擴張與死亡的哲學等議題。',
];
