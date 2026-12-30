// AR 實境觀看：按下後才載入 model-viewer 與模型。
// 手機（iOS Quick Look / Android Scene Viewer / WebXR）顯示「放進你的空間」；不支援 AR 的裝置顯示 QR code。
export function initAr() {
  const btn = document.querySelector<HTMLButtonElement>('.ar-btn');
  const dlg = document.querySelector<HTMLDialogElement>('.ar-dlg');
  const stage = dlg?.querySelector<HTMLElement>('[data-ar-stage]');
  if (!btn || !dlg || !stage) return;
  const qr = dlg.querySelector<HTMLElement>('.ar-qr')!;
  const hint = dlg.querySelector<HTMLElement>('.ar-hint')!;
  const no = dlg.querySelector<HTMLElement>('.ar-no')!;
  let mv: (HTMLElement & { canActivateAR?: boolean; activateAR?: () => Promise<void> }) | null = null;

  const open = async () => {
    dlg.showModal();
    if (!mv) {
      await import('@google/model-viewer');
      mv = document.createElement('model-viewer') as typeof mv & HTMLElement;
      const attrs: Record<string, string> = {
        src: new URL(btn.dataset.src!, location.href).href,
        alt: `${btn.dataset.title} 3D 模型`,
        ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'ar-scale': 'auto', 'ar-placement': 'floor',
        'camera-controls': '', 'touch-action': 'none', 'interaction-prompt': 'none',
        'shadow-intensity': '1', 'shadow-softness': '0.8', exposure: '1', 'environment-image': 'neutral',
        'camera-orbit': '-30deg 78deg auto', loading: 'eager', reveal: 'auto',
      };
      for (const [k, v] of Object.entries(attrs)) mv!.setAttribute(k, v);
      const go = document.createElement('button');
      go.type = 'button'; go.slot = 'ar-button'; go.className = 'ar-go';
      go.textContent = '放進你的空間 View in your space';
      mv!.append(go);
      stage.append(mv!);
      const decide = () => {
        const can = !!mv!.canActivateAR;
        const narrow = matchMedia('(max-width: 700px)').matches;
        qr.hidden = can || narrow;
        no.hidden = can || !narrow;
        hint.hidden = can && narrow;
      };
      mv!.addEventListener('load', decide, { once: true });
      setTimeout(decide, 1500);
    }
  };
  btn.addEventListener('click', open);
  dlg.querySelector('.ar-close')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => btn.focus({ preventScroll: true }));
  if (location.hash === '#ar') open();
}
