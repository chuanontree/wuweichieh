// 會呼吸的網站：每 10 秒換一種狀態（原色 → 紅 → 浮雕 → 鏤空 → 大理石 → 負片 → …），
// 換場輪流使用三種「像素炸裂」：放射爆破、掃描、墜落；並疊上衝擊波、閃光碎片與飛散粒子。
// 新狀態以 View Transitions 逐格遮罩揭開，文字與圖片全程可見；logo 在換場時翻轉，平時隨週期呼吸。
// 減少動態偏好：只做 1.2 秒淡入淡出、不呼吸。分頁在背景、開著彈窗／X-RAY、或正在捲動時延後。
const PERIOD = 10000;
const REVEAL = 1100;
const FRAMES = 20;
const STATES = ['', 's-red', 's-relief', 's-hollow', 's-marble', 's-inverse'] as const;
const KINDS = ['burst', 'scan', 'rain'] as const;
type Kind = (typeof KINDS)[number];

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const isDark = document.body.classList.contains('dark');
const baseColor = meta?.content ?? '#ffffff';
const THEME: Record<string, string> = { '': baseColor, 's-red': '#ff3322', 's-relief': '#e4e6e9', 's-hollow': '#050505', 's-marble': '#ececec', 's-inverse': isDark ? '#ffffff' : '#0a0a0a' };
const FLASH: Record<string, string> = { '': '#ff3322', 's-red': '#ffffff', 's-relief': '#0a0a0a', 's-hollow': '#ededed', 's-marble': '#ff3322', 's-inverse': isDark ? '#0a0a0a' : '#ffffff' };

let idx = 0;
try { idx = (+(sessionStorage.getItem('cyc') || 0)) % STATES.length; } catch {}
let kindIdx = Math.floor(Math.random() * KINDS.length);
let lastScroll = 0;
addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });

// 預先載入材質，切換時不閃白
const preload = () => ['silver', 'marble', 'green'].forEach((n) => { const i = new Image(); i.src = `/wuweichieh/fx/${n}-tile.webp`; });

interface Plan { cols: number; rows: number; cell: number; t: Float32Array; ox: number; oy: number; maxD: number; kind: Kind }

function plan(kind: Kind): Plan {
  const w = innerWidth, h = innerHeight;
  const cell = w < 700 ? 20 : 32;
  const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
  const t = new Float32Array(cols * rows);
  const ox = cols * (0.2 + Math.random() * 0.6), oy = rows * (0.2 + Math.random() * 0.6);
  const maxD = Math.hypot(Math.max(ox, cols - ox), Math.max(oy, rows - oy));
  if (kind === 'burst') {
    // 靠近爆點的碎片大、外圍碎片小：先算區塊，再讓區塊內每格共用時間
    const blockT = new Map<string, number>();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot(x + 0.5 - ox, y + 0.5 - oy) / maxD;
      const L = d < 0.18 ? 4 : d < 0.42 ? 2 : 1;
      const k = `${L}:${Math.floor(x / L)}:${Math.floor(y / L)}`;
      let v = blockT.get(k);
      if (v === undefined) { v = Math.min(0.985, d * 0.78 + Math.random() * 0.2); blockT.set(k, v); }
      t[y * cols + x] = v;
    }
  } else if (kind === 'scan') {
    const down = Math.random() < 0.5;
    for (let y = 0; y < rows; y++) {
      const glitch = Math.random() < 0.12 ? (Math.random() - 0.5) * 0.25 : 0;
      for (let x = 0; x < cols; x++) {
        const yy = down ? y / rows : 1 - y / rows;
        t[y * cols + x] = Math.max(0, Math.min(0.985, yy * 0.82 + glitch + Math.random() * 0.1));
      }
    }
  } else {
    const c0 = Array.from({ length: cols }, () => Math.random() * 0.42);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) t[y * cols + x] = Math.min(0.985, c0[x] + (y / rows) * 0.5 + Math.random() * 0.05);
  }
  return { cols, rows, cell, t, ox, oy, maxD, kind };
}

function masks(P: Plan): string[] {
  const { cols, rows, t } = P;
  const S = 4;
  const c = document.createElement('canvas');
  c.width = cols * S; c.height = rows * S;
  const g = c.getContext('2d')!;
  const out: string[] = [];
  for (let f = 0; f <= FRAMES; f++) {
    const p = f / FRAMES;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    for (let i = 0; i < t.length; i++) if (t[i] < p || f === FRAMES) g.fillRect((i % cols) * S, ((i / cols) | 0) * S, S, S);
    out.push(`url(${c.toDataURL('image/png')})`);
  }
  return out;
}

// 特效層：衝擊波、前緣閃光格、網格、飛散碎片、掃描殘影
function fxCanvas(P: Plan, flash: string, fg: string) {
  const cv = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '9999', viewTransitionName: 'fx' } as any);
  const g = cv.getContext('2d')!;
  g.scale(dpr, dpr);
  const { cols, t, cell, kind } = P;
  const ox = P.ox * cell, oy = P.oy * cell, maxR = P.maxD * cell;
  const spawned = new Uint8Array(t.length);
  type Pt = { x: number; y: number; vx: number; vy: number; s: number; life: number; age: number; c: string };
  const parts: Pt[] = [];
  const streaks = Array.from({ length: 4 }, () => ({ at: Math.random() * 0.9, y: Math.random() * H, h: 1 + Math.random() * 3 }));
  const start = performance.now();
  let last = start;
  const frame = (now: number) => {
    const el = now - start, dt = Math.min(0.05, (now - last) / 1000); last = now;
    const p = el / REVEAL;
    g.clearRect(0, 0, W, H);
    if (p <= 1.15) {
      // 前緣：閃光格與網格框
      for (let i = 0; i < t.length; i++) {
        const a = p - t[i];
        if (a < -0.06 || a > 0.16) continue;
        const x = (i % cols) * cell, y = ((i / cols) | 0) * cell;
        if (a >= 0) {
          g.globalAlpha = Math.max(0, 1 - a / 0.16) * 0.9;
          g.fillStyle = flash;
          g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          if (!spawned[i]) {
            spawned[i] = 1;
            if (Math.random() < (kind === 'burst' ? 0.1 : 0.05)) {
              const cx = x + cell / 2, cy = y + cell / 2;
              let vx: number, vy: number;
              if (kind === 'burst') { const dx = cx - ox, dy = cy - oy, l = Math.hypot(dx, dy) || 1, sp = 260 + Math.random() * 620; vx = (dx / l) * sp; vy = (dy / l) * sp; }
              else { vx = (Math.random() - 0.5) * 120; vy = 300 + Math.random() * 500; }
              parts.push({ x: cx, y: cy, vx, vy, s: 2 + Math.random() * 5, life: 0.5 + Math.random() * 0.5, age: 0, c: Math.random() < 0.6 ? flash : fg });
            }
          }
        } else {
          g.globalAlpha = (1 + a / 0.06) * 0.4;
          g.strokeStyle = flash;
          g.lineWidth = 1;
          g.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        }
      }
      if (kind === 'burst') {
        // 衝擊：起爆閃光、兩道擴散環、十字準星
        if (p < 0.2) {
          const r = cell * (2 + p * 30), gr = g.createRadialGradient(ox, oy, 0, ox, oy, r);
          gr.addColorStop(0, flash); gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 1 - p / 0.2; g.fillStyle = gr; g.beginPath(); g.arc(ox, oy, r, 0, 7); g.fill();
        }
        for (const [k, w, a] of [[1, 2.5, 0.9], [0.82, 1, 0.45]] as const) {
          const R = (p / 0.78) * maxR * k;
          g.globalAlpha = Math.max(0, 1 - p) * a; g.strokeStyle = flash; g.lineWidth = w;
          g.beginPath(); g.arc(ox, oy, R, 0, 7); g.stroke();
        }
        if (p < 0.7) {
          g.globalAlpha = 1 - p / 0.7; g.strokeStyle = flash; g.lineWidth = 1;
          const L = 26 + p * 60;
          g.beginPath();
          g.moveTo(ox - L, oy); g.lineTo(ox - 8, oy); g.moveTo(ox + 8, oy); g.lineTo(ox + L, oy);
          g.moveTo(ox, oy - L); g.lineTo(ox, oy - 8); g.moveTo(ox, oy + 8); g.lineTo(ox, oy + L);
          g.stroke();
          g.strokeRect(ox - 14, oy - 14, 28, 28);
        }
      }
      // 掃描殘影：瞬間出現的橫向光條（含錯位副本）
      for (const s of streaks) {
        const a = p - s.at;
        if (a < 0 || a > 0.07) continue;
        g.globalAlpha = (1 - a / 0.07) * 0.75; g.fillStyle = flash; g.fillRect(0, s.y, W, s.h);
        g.globalAlpha *= 0.5; g.fillStyle = fg; g.fillRect(12, s.y + s.h + 2, W, 1);
      }
    }
    // 碎片
    for (const q of parts) {
      q.age += dt; if (q.age > q.life) continue;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; q.vy = q.vy * 0.97 + (kind === 'burst' ? 0 : 400 * dt);
      g.globalAlpha = 1 - q.age / q.life; g.fillStyle = q.c;
      g.fillRect(q.x, q.y, q.s, q.s);
      g.globalAlpha *= 0.35; g.fillRect(q.x - q.vx * 0.03, q.y - q.vy * 0.03, q.s * 0.7, q.s * 0.7);
    }
    g.globalAlpha = 1;
    if (el < REVEAL + 1000) requestAnimationFrame(frame); else cv.remove();
  };
  requestAnimationFrame(frame);
  return cv;
}

function apply(i: number) {
  for (const s of STATES) if (s) root.classList.remove(s);
  if (STATES[i]) root.classList.add(STATES[i]);
  if (meta) meta.content = THEME[STATES[i]];
  try { sessionStorage.setItem('cyc', String(i)); } catch {}
}

let breathLine: HTMLElement | null = null;
function restartBreath() {
  if (!breathLine) return;
  breathLine.style.animation = 'none';
  void breathLine.offsetWidth;
  breathLine.style.animation = '';
}

function busy() {
  return document.hidden || !!document.querySelector('dialog[open]') || !!document.querySelector('.xray-btn[aria-pressed="true"]') || performance.now() - lastScroll < 500;
}

function step() {
  idx = (idx + 1) % STATES.length;
  const next = STATES[idx];
  const vt = (document as any).startViewTransition;
  restartBreath();
  if (reduce.matches) { root.classList.add('cyc-fade'); apply(idx); return; }
  const kind = KINDS[kindIdx++ % KINDS.length];
  const P = plan(kind);
  const flash = FLASH[next];
  root.classList.add('flip');
  setTimeout(() => root.classList.remove('flip'), 1300);
  if (!vt) {
    root.classList.add('cyc-fade');
    apply(idx);
    document.body.append(fxCanvas(P, flash, getComputedStyle(document.body).color));
    return;
  }
  const frames = masks(P);
  const tr = vt.call(document, () => {
    apply(idx);
    document.body.append(fxCanvas(P, flash, getComputedStyle(document.body).color));
  });
  tr.ready.then(() => {
    root.animate({ maskImage: frames, webkitMaskImage: frames } as any, { duration: REVEAL, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)' } as any);
  }).catch(() => {});
}

export function initCycle() {
  apply(idx);
  const header = document.querySelector('.site-header');
  if (header) { breathLine = document.createElement('div'); breathLine.className = 'breath'; breathLine.setAttribute('aria-hidden', 'true'); header.append(breathLine); }
  if (!reduce.matches) root.classList.add('breathing');
  (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500)))(preload);
  const loop = () => { if (busy()) { setTimeout(loop, 700); return; } step(); setTimeout(loop, PERIOD); };
  setTimeout(loop, PERIOD);
}
