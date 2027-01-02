// 《Untitled》燈光表演：照作者的 ESP32 韌體 home_ambient.ino（居家展示燈效 v2）逐行移植。
// 48 顆燈：下段 0~17、中段（卵）18~29、上段 30~47；六段場景各 20 秒，段落間 4 秒融接，一輪 120 秒。
type C = [number, number, number];
const NUM = 48, MID_START = 18, MID_LEN = 12;
const SCENE_MS = 20000, FADE_MS = 4000, SPEED = 1, PIPE_GAIN = 1.4, BRIGHT = 110 / 255;
const PI = Math.PI;
const mix = (a: C, b: C, w: number): C => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
const mul = (a: C, k: number): C => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth01 = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const fract = (x: number) => x - Math.floor(x);
const hashf = (i: number) => { let x = Math.imul(i, 2654435761) >>> 0; x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 2246822519) >>> 0; x = (x ^ (x >>> 13)) >>> 0; return (x & 0xffff) / 65535; };
const noise1 = (x: number) => { const i = Math.floor(x); let f = x - i; f = f * f * (3 - 2 * f); return hashf(i) + (hashf(i + 1) - hashf(i)) * f; };

const BLUE: C = [0, 0.15, 0.85], CYAN: C = [0, 0.55, 0.75], VIOLET: C = [0.45, 0, 0.8], MAGENTA: C = [0.7, 0.05, 0.55];
const GREEN: C = [0, 0.8, 0.3], LIME: C = [0.35, 0.85, 0.1], NIGHT: C = [0, 0.01, 0.06];
const grad = (cs: C[], x: number): C => { const n = cs.length; x = fract(x) * n; const i = Math.floor(x); return mix(cs[i % n], cs[(i + 1) % n], smooth01(x - i)); };
const BLUE_VIOLET = [BLUE, CYAN, BLUE, VIOLET], GREEN_VIOLET = [GREEN, CYAN, VIOLET, MAGENTA], AURORA = [GREEN, LIME, CYAN, VIOLET];

const pipeY = (i: number) => i;
const pipeD = (i: number) => (i < MID_START ? MID_START - 1 - i : i - (MID_START + MID_LEN));
const eggR = (m: number) => Math.abs(m - (MID_LEN - 1) * 0.5) / ((MID_LEN - 1) * 0.5);
const isPipe = (i: number) => i < MID_START || i >= MID_START + MID_LEN;
const eggBlob = (r: number, radius: number, soft: number) => smooth01((radius - r) / soft + 0.5);

type Scene = (t: number, out: C[]) => void;
const tide: Scene = (t, out) => {
  const td = 0.5 - 0.5 * Math.cos((t * 2 * PI) / 8);
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) { const y = pipeY(i); const c = grad(BLUE_VIOLET, y / 40 - t * 0.09); const wave = 0.65 + 0.35 * Math.sin(y * 0.25 - t * 1.6); out[i] = mul(c, (0.28 + 0.18 * td) * wave); }
    else { const r = eggR(i - MID_START); const radius = 0.35 + 0.75 * td; const c = mix(VIOLET, CYAN, td * (1 - r)); out[i] = add(mul(c, 0.55 * eggBlob(r, radius, 0.35)), mul(BLUE, 0.06)); }
  }
};
const converge: Scene = (t, out) => {
  const P = 4, ph = fract(t / P);
  const inhale = ph < 0.55 ? 0 : smooth01((ph - 0.55) / 0.15) * (1 - smooth01((ph - 0.75) / 0.25));
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) {
      const d = pipeD(i); const c = grad(GREEN_VIOLET, d / 30 + t * 0.12);
      const front = (1 - ph / 0.6) * 20, x = d - front;
      const pulse = ph < 0.6 ? Math.exp((-x * x) / 6) : 0;
      const out2 = ph > 0.7 ? Math.exp(-((d - ((ph - 0.7) / 0.3) * 20) ** 2) / 8) * 0.5 : 0;
      out[i] = mul(c, 0.2 + 0.45 * pulse + 0.35 * out2);
    } else { const r = eggR(i - MID_START); const radius = 0.3 + 0.85 * inhale; const c = grad(GREEN_VIOLET, t * 0.12 + r * 0.3); out[i] = mul(c, 0.2 + 0.5 * eggBlob(r, radius, 0.3)); }
  }
};
const bounce: Scene = (t, out) => {
  const P = 1.6, ph = fract(t / P), n = Math.floor(t / P);
  const h = 4 * ph * (1 - ph), ballY = 1.2 + h * 8.5;
  const squash = 1 + 0.8 * Math.exp(-Math.min(ph, 1 - ph) * 25);
  const ballC = grad(BLUE_VIOLET, n * 0.25), since = ph * P;
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) {
      const y = pipeY(i), d = pipeD(i); const base = grad(BLUE_VIOLET, y / 48 + t * 0.05);
      const x = d - since * 14; const ripple = Math.exp((-x * x) / 3) * Math.exp(-since * 1.2);
      out[i] = add(mul(base, 0.18), mul(ballC, 0.7 * ripple));
    } else {
      const m = i - MID_START, x = (m - ballY) / squash, ball = Math.exp((-x * x) / 1.6);
      const floorGlow = Math.exp(-since * 4) * eggBlob(eggR(m), 1.1, 0.4);
      out[i] = add(mul(VIOLET, 0.1), add(mul(ballC, 0.75 * ball), mul(ballC, 0.25 * floorGlow)));
    }
  }
};
const aurora: Scene = (t, out) => {
  const core = 0.5 - 0.5 * Math.cos((t * 2 * PI) / 6);
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) {
      const y = pipeY(i), a = noise1(y * 0.18 - t * 0.55), b = noise1(y * 0.12 + t * 0.35 + 100);
      const c = add(mul(grad(AURORA, y / 60 + t * 0.03), a ** 1.6 * 0.6), mul(VIOLET, b ** 2 * 0.45));
      out[i] = add(c, mul(NIGHT, 0.8));
    } else { const r = eggR(i - MID_START); const radius = 0.4 + 0.7 * core; const c = mix(VIOLET, GREEN, noise1(t * 0.4 + 7)); out[i] = add(mul(c, 0.55 * eggBlob(r, radius, 0.4)), mul(VIOLET, 0.08)); }
  }
};
const breath: Scene = (t, out) => {
  const P = 7, ph = fract(t / P);
  const lung = ph < 0.43 ? smooth01(ph / 0.43) : 1 - smooth01((ph - 0.43) / 0.57);
  const exh = ph < 0.43 ? -1 : (ph - 0.43) / 0.57;
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) {
      const d = pipeD(i); const c = grad(GREEN_VIOLET, 0.55 + d / 40 - t * 0.04);
      let push = 0; if (exh >= 0) { const x = d - exh * 22; push = Math.exp((-x * x) / 10) * (1 - exh * 0.6); }
      const pull = ph < 0.43 ? (1 - d / 17) * lung * 0.4 : 0;
      out[i] = mul(c, 0.16 + 0.5 * push + pull);
    } else { const r = eggR(i - MID_START); const radius = 0.25 + 0.9 * lung; const c = mix(BLUE, VIOLET, lung); out[i] = add(mul(c, 0.15 + 0.45 * eggBlob(r, radius, 0.3)), mul(CYAN, 0.12 * lung * (1 - r))); }
  }
};
const candle: Scene = (t, out) => {
  const ember: C = [1, 0.18, 0.01], flame: C = [1, 0.4, 0.05], core: C = [1, 0.75, 0.45];
  const f = 0.8 + 0.12 * noise1(t * 3) + 0.08 * noise1(t * 7 + 30);
  for (let i = 0; i < NUM; i++) {
    if (isPipe(i)) { const y = pipeY(i), d = pipeD(i); const n = noise1(y * 0.35 - t * 0.8); const warm = 1 - d / 17; out[i] = mul(ember, (0.06 + 0.22 * warm) * (0.5 + 0.5 * n) * (0.9 + 0.1 * f)); }
    else { const r = eggR(i - MID_START); const radius = 0.75 + 0.12 * (f - 0.8) * 5; out[i] = add(mul(flame, 0.5 * f * eggBlob(r, radius, 0.5)), mul(core, 0.25 * f * eggBlob(r, radius * 0.45, 0.3))); }
  }
};
const SCENES = [tide, converge, bounce, aurora, breath, candle];

/** 以毫秒算出 48 顆燈的顏色（0~1，已含亮度設定），寫進 out（長度 144，RGB 連續）。 */
export function renderLeds(ms: number, out: Float32Array) {
  const loop = SCENE_MS * SCENES.length, tl = ms % loop;
  const cur = Math.floor(tl / SCENE_MS), inScene = tl % SCENE_MS, t = (ms / 1000) * SPEED;
  const a: C[] = new Array(NUM); SCENES[cur](t, a);
  const w = smooth01((inScene - (SCENE_MS - FADE_MS)) / FADE_MS);
  if (w > 0) { const b: C[] = new Array(NUM); SCENES[(cur + 1) % SCENES.length](t, b); for (let i = 0; i < NUM; i++) a[i] = mix(a[i], b[i], w); }
  const master = smooth01(ms / 1500);
  for (let i = 0; i < NUM; i++) {
    const g = master * (isPipe(i) ? PIPE_GAIN : 1);
    // 跟韌體一樣先夾到 0~1 再乘整體亮度；燈條值當 sRGB，轉成線性光給 3D 著色器
    for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.pow(clamp01(a[i][j] * g) * BRIGHT, 2.2);
  }
}
export const LED_COUNT = NUM;
