// B. X-ray 透視：按下後 700ms 內由按鈕位置擴散成黑底白線的 3D 結構；再按復原。
// Three.js 與模型都在第一次按下後才載入。
export function initXray() {
  const btn = document.querySelector<HTMLButtonElement>('.xray-btn:not(.ar-btn)');
  const root = document.querySelector<HTMLElement>('[data-xray-root]');
  const layer = root?.querySelector<HTMLElement>('.xray-layer');
  const canvas = layer?.querySelector<HTMLCanvasElement>('canvas');
  if (!btn || !root || !layer || !canvas) return;
  let viewer: { start(): void; stop(): void } | null = null;
  let loading: Promise<void> | null = null;
  let open = false;

  const setOrigin = () => {
    const r = root.getBoundingClientRect(), b = btn.getBoundingClientRect();
    layer.style.setProperty('--ox', `${b.left + b.width / 2 - r.left}px`);
    layer.style.setProperty('--oy', `${b.top + b.height / 2 - r.top}px`);
  };

  const toggle = async () => {
    open = !open;
    btn.setAttribute('aria-pressed', String(open));
    if (open) {
      setOrigin();
      layer.hidden = false;
      layer.setAttribute('aria-hidden', 'false');
      if (!viewer) {
        loading ??= import('./xray-viewer').then(async (m) => {
          viewer = await m.createViewer(canvas, btn.dataset.model!, Number(btn.dataset.yaw || 0), Number(btn.dataset.pitch || 0));
        });
        await loading;
      }
      if (!open) return;
      viewer!.start();
      requestAnimationFrame(() => layer.classList.add('open'));
      canvas.focus({ preventScroll: true });
    } else {
      layer.classList.remove('open');
      layer.setAttribute('aria-hidden', 'true');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => { if (!open) { layer.hidden = true; viewer?.stop(); } }, reduce ? 0 : 700);
      btn.focus({ preventScroll: true });
    }
  };
  btn.addEventListener('click', toggle);
  layer.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) toggle(); });
}
