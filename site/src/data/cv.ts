// 以「展歷與獲獎紀錄.docx」為底。
export type CvItem = { year: string; title: string; kind: string; place?: string };

export const EDUCATION = [
  '國立清華大學 藝術學院學士班 科技藝術組',
  '國立臺北藝術大學 新媒體藝術學系碩士班',
];

export const CV: CvItem[] = [
  { year: '2027', title: 'ONE ART TAIPEI', kind: '藝術博覽會', place: 'JR東日本大飯店' },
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
  '新媒體藝術家。畢業於國立清華大學藝術學院學士班科技藝術組，現就讀國立臺北藝術大學新媒體藝術學系碩士班。創作橫跨互動裝置、雕塑、穿戴裝置、繪畫、影像與飾品設計。',
  '其創作以 FLOW-ER 為起點。這個名稱疊合了「流動」與「花」，以花的姿態探問個體如何在社會結構中站立、流動與抵抗；雙關語與文字編排也自此成為他主要的創作語彙，用以將個人的轉變具象化。',
  '隨著創作從平面延伸到身體，他開始以穿戴裝置處理自我的表演性，將身體視為被觀看、被社群平台形塑的介面。其後，他的關注由個體轉向關係與時間，探討慾望與上癮、記憶的失真，以及死亡如何反向驅動生命，並以機械化的方式拆解人際間的情感。',
  '在拆解情感的過程中，他進一步追問情感與介面的關係：許多被視為源自人的情緒，實則由系統所生產。近年作品因此聚焦於擬態、AI 系統的權力擴張與後人類處境，思考當演算法逐漸掌握決定權時，人在系統中的位置。',
  '目前，他將視角從個體推向群體，以去語意化的方式轉譯社群上炎上、公審與抵制等集體情緒，只保留其強度，使之成為可被觀看的身體反應。從代表自我的花到吸收個體的系統，他的創作始終圍繞著身體與系統之間的流動。',
];
