// A. 像素炸裂：主標由透出作品照片的方塊碎片，在 0.9 秒內組回完整文字。
// 每次造訪（session）只播一次；點擊、捲動或按鍵立即完成；尊重 prefers-reduced-motion。
const DURATION = 900;
const KEY = 'burst-played';

export function initBurst(title: HTMLElement | null) {
  if (!title) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let played = false;
  try { played = sessionStorage.getItem(KEY) === '1'; } catch {}
  if (reduce || played) return;
  try { sessionStorage.setItem(KEY, '1'); } catch {}

  const src = title.dataset.burst!;
  title.style.color = 'transparent';
  let done = false;
  let canvas: HTMLCanvasElement | null = null;
  const finish = () => {
    if (done) return;
    done = true;
    title.style.color = '';
    canvas?.remove();
    removeEventListener('wheel', finish);
    removeEventListener('scroll', finish);
    removeEventListener('pointerdown', finish);
    removeEventListener('keydown', finish);
    removeEventListener('touchstart', finish);
  };
  addEventListener('wheel', finish, { passive: true });
  addEventListener('scroll', finish, { passive: true });
  addEventListener('pointerdown', finish);
  addEventListener('keydown', finish);
  addEventListener('touchstart', finish, { passive: true });
  // Safety: never leave the title hidden.
  setTimeout(finish, 2600);

  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  Promise.all([document.fonts.ready, img.decode().catch(() => null)]).then(() => {
    if (done) return;
    const rect = title.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.ceil(rect.width), H = Math.ceil(rect.height);
    if (!W || !H) return finish();

    // Text mask at the title's real layout.
    const mask = document.createElement('canvas');
    mask.width = W; mask.height = H;
    const m = mask.getContext('2d', { willReadFrequently: true })!;
    m.fillStyle = '#000';
    title.querySelectorAll('span').forEach((s) => {
      const r = s.getBoundingClientRect();
      const cs = getComputedStyle(s);
      m.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      (m as any).letterSpacing = cs.letterSpacing;
      m.textBaseline = 'alphabetic';
      const metrics = m.measureText(s.textContent || '');
      const asc = metrics.fontBoundingBoxAscent ?? parseFloat(cs.fontSize) * 0.8;
      const desc = metrics.fontBoundingBoxDescent ?? parseFloat(cs.fontSize) * 0.2;
      const lineH = r.height;
      const y = r.top - rect.top + (lineH - (asc + desc)) / 2 + asc;
      m.fillText(s.textContent || '', r.left - rect.left, y);
    });
    const data = m.getImageData(0, 0, W, H).data;

    // Photo colours, cover-fitted to the title box.
    const photo = document.createElement('canvas');
    photo.width = W; photo.height = H;
    const p = photo.getContext('2d', { willReadFrequently: true })!;
    if (img.naturalWidth) {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      p.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
    } else { p.fillStyle = '#0a0a0a'; p.fillRect(0, 0, W, H); }
    const pd = p.getImageData(0, 0, W, H).data;

    const b = Math.max(6, Math.round(W / 140));
    type P = { x: number; y: number; sx: number; sy: number; r: number; c: string; d: number };
    const parts: P[] = [];
    for (let y = 0; y < H; y += b) for (let x = 0; x < W; x += b) {
      const cx = Math.min(W - 1, x + (b >> 1)), cy = Math.min(H - 1, y + (b >> 1));
      if (data[(cy * W + cx) * 4 + 3] < 128) continue;
      const i = (cy * W + cx) * 4;
      const a = Math.random() * Math.PI * 2, dist = (0.25 + Math.random() * 0.75) * Math.max(W, H) * 0.6;
      parts.push({ x, y, sx: x + Math.cos(a) * dist, sy: y + Math.sin(a) * dist * 0.6, r: (Math.random() - 0.5) * 3, c: `rgb(${pd[i]},${pd[i + 1]},${pd[i + 2]})`, d: Math.random() * 0.35 });
    }

    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = W * dpr; canvas.height = H * dpr;
    Object.assign(canvas.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', pointerEvents: 'none' });
    title.appendChild(canvas);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    const ink = getComputedStyle(document.body).color;
    const t0 = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const frame = (now: number) => {
      if (done) return;
      const t = Math.min(1, (now - t0) / DURATION);
      ctx.clearRect(0, 0, W, H);
      for (const q of parts) {
        const k = ease(Math.max(0, Math.min(1, (t - q.d) / (1 - q.d))));
        const x = q.sx + (q.x - q.sx) * k, y = q.sy + (q.y - q.sy) * k;
        ctx.save();
        ctx.translate(x + b / 2, y + b / 2);
        ctx.rotate(q.r * (1 - k));
        ctx.fillStyle = q.c;
        ctx.globalAlpha = Math.min(1, k * 2 + 0.15);
        ctx.fillRect(-b / 2, -b / 2, b + 0.6, b + 0.6);
        ctx.restore();
      }
      if (t > 0.82) { // photo blocks settle into solid ink
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = (t - 0.82) / 0.18;
        ctx.fillStyle = ink;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
      if (t < 1) requestAnimationFrame(frame); else finish();
    };
    requestAnimationFrame(frame);
  });
}
