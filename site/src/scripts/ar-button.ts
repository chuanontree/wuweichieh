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
      if (btn.dataset.light) {
        // 開燈：照作者韌體 home_ambient.ino 的燈光表演，透明燈管、卵形燈罩與燈條沿高度逐顆發光
        const lt = document.createElement('button');
        lt.type = 'button'; lt.className = 'ar-light'; lt.setAttribute('aria-pressed', 'false'); lt.textContent = '開燈 Light on';
        dlg.append(lt);
        const { renderLeds, LED_COUNT } = await import('./light-show');
        const leds = new Float32Array(LED_COUNT * 3);
        const U = { uLed: { value: leds }, uLedB: { value: [0, 0, 0, 1] }, uLedOn: { value: 0 } };
        let scene: any = null, raf = 0, t0 = 0, glass: any[] = [];
        const hook = (m: any, gain: number) => {
          m.onBeforeCompile = (sh: any) => {
            Object.assign(sh.uniforms, U, { uLedGain: { value: gain } });
            sh.vertexShader = 'varying float vLedY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLedY = (modelMatrix * vec4(transformed, 1.0)).y;');
            sh.fragmentShader = `varying float vLedY; uniform vec3 uLed[${LED_COUNT}]; uniform vec4 uLedB; uniform float uLedOn; uniform float uLedGain;\n` +
              sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
              {
                float y = vLedY, u;
                if (y < uLedB.y) u = (y - uLedB.x) / (uLedB.y - uLedB.x) * 18.0;
                else if (y < uLedB.z) u = 18.0 + (y - uLedB.y) / (uLedB.z - uLedB.y) * 12.0;
                else u = 30.0 + (y - uLedB.z) / (uLedB.w - uLedB.z) * 18.0;
                u = clamp(u - 0.5, 0.0, ${LED_COUNT - 1}.0);
                int i0 = int(floor(u)); int i1 = min(i0 + 1, ${LED_COUNT - 1});
                totalEmissiveRadiance = mix(totalEmissiveRadiance, mix(uLed[i0], uLed[i1], fract(u)) * uLedGain, uLedOn);
              }`);
          };
          m.customProgramCacheKey = () => 'led' + gain;
          m.needsUpdate = true;
        };
        mv!.addEventListener('load', () => {
          const sym = Object.getOwnPropertySymbols(mv).find((s) => s.description === 'scene');
          scene = sym && (mv as any)[sym];
          if (!scene) { lt.remove(); return; }
          scene.updateMatrixWorld(true);
          const meshes: any[] = []; scene.traverse((o: any) => o.isMesh && meshes.push(o));
          const box = (o: any) => { o.geometry.computeBoundingBox(); return o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); };
          const em = (o: any) => o.material.emissive && o.material.emissive.r + o.material.emissive.g + o.material.emissive.b > 0.5;
          const tube = meshes.filter((o) => o.material.transparent).sort((a, b) => box(b).max.y - box(b).min.y - (box(a).max.y - box(a).min.y));
          const strip = meshes.filter(em);
          if (tube.length < 2) { lt.remove(); return; }
          const all = box(tube[0]), egg = box(tube[1]);
          U.uLedB.value = [all.min.y, egg.min.y, egg.max.y, all.max.y];
          glass = tube.map((o) => ({ m: o.material, op: o.material.opacity }));
          tube.forEach((o) => hook(o.material, 13));
          strip.forEach((o) => hook(o.material, 14));
        }, { once: true });
        const tick = () => {
          renderLeds(performance.now() - t0, leds);
          scene?.queueRender?.(); raf = requestAnimationFrame(tick);
        };
        const set = (on: boolean) => {
          lt.setAttribute('aria-pressed', String(on)); lt.textContent = on ? '關燈 Light off' : '開燈 Light on';
          U.uLedOn.value = on ? 1 : 0;
          glass.forEach(({ m, op }) => { m.opacity = on ? Math.max(op, 0.72) : op; });
          cancelAnimationFrame(raf);
          if (on) { t0 = performance.now(); raf = requestAnimationFrame(tick); } else scene?.queueRender?.();
          mv!.setAttribute('exposure', on ? '0.75' : '1');
        };
        lt.addEventListener('click', () => set(lt.getAttribute('aria-pressed') !== 'true'));
        dlg.addEventListener('close', () => set(false));
      }
      setTimeout(decide, 1500);
    }
  };
  btn.addEventListener('click', open);
  dlg.querySelector('.ar-close')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => btn.focus({ preventScroll: true }));
  if (location.hash === '#ar') open();
}
