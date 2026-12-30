// Show a work image next to the cursor while hovering a row (desktop only).
export function initHover() {
  const mq = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 721px)');
  const rows = Array.from(document.querySelectorAll<HTMLElement>('.row'));
  let raf = 0;
  const move = (e: PointerEvent) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const x = Math.min(e.clientX, innerWidth * 0.7);
      document.documentElement.style.setProperty('--mx', `${x}px`);
      document.documentElement.style.setProperty('--my', `${Math.max(160, Math.min(e.clientY, innerHeight - 160))}px`);
    });
  };
  rows.forEach((row) => {
    const on = () => mq.matches && row.classList.add('on');
    const off = () => row.classList.remove('on');
    row.addEventListener('pointerenter', on);
    row.addEventListener('pointerleave', off);
    row.addEventListener('pointermove', move);
  });
}
