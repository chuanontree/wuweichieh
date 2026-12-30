import * as THREE from 'three';

// Binary layout (see tools/xray.mjs): u32 headerLen, JSON header, Int16 positions, triangle indices, edge indices.
async function load(urlStr: string) {
  const buf = await (await fetch(urlStr)).arrayBuffer();
  const hl = new Uint32Array(buf, 0, 1)[0];
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  let o = 4 + hl;
  const q = new Int16Array(buf, o, h.nv * 3); o += q.byteLength; o += (4 - (o % 4)) % 4;
  const IA = h.idx === 32 ? Uint32Array : Uint16Array;
  const tri = new IA(buf, o, h.nt * 3); o += tri.byteLength; o += (4 - (o % 4)) % 4;
  const edge = new IA(buf, o, h.ne * 2);
  const pos = new Float32Array(h.nv * 3);
  for (let i = 0; i < h.nv; i++) for (let j = 0; j < 3; j++) pos[3 * i + j] = h.min[j] + ((q[3 * i + j] + 32768) / 65535) * (h.max[j] - h.min[j]);
  return { pos, tri, edge, min: h.min as number[], max: h.max as number[] };
}

export async function createViewer(canvas: HTMLCanvasElement, modelUrl: string, yaw0: number, pitch0: number) {
  const data = await load(modelUrl);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0x000000, 1);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);

  const pos = new THREE.BufferAttribute(data.pos, 3);
  const center = new THREE.Vector3((data.min[0] + data.max[0]) / 2, (data.min[1] + data.max[1]) / 2, (data.min[2] + data.max[2]) / 2);
  const size = Math.max(data.max[0] - data.min[0], data.max[1] - data.min[1], data.max[2] - data.min[2]);

  const group = new THREE.Group();
  // Black occluder so hidden lines fall away.
  const fillGeo = new THREE.BufferGeometry();
  fillGeo.setAttribute('position', pos);
  fillGeo.setIndex(new THREE.BufferAttribute(data.tri, 1));
  fillGeo.computeVertexNormals();
  // Black body with a thin white rim, so smooth tubes still read as outlines.
  const rim = new THREE.ShaderMaterial({
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV;
      void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float r = smoothstep(0.72, 0.98, f) * 0.85; gl_FragColor = vec4(vec3(r), 1.0); }`,
  });
  const fill = new THREE.Mesh(fillGeo, rim);
  // Precomputed outline edges, white.
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', pos);
  lineGeo.setIndex(new THREE.BufferAttribute(data.edge, 1));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0xffffff }));
  // Faint see-through ghost of the back edges.
  const ghost = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthTest: false }));
  group.add(fill, ghost, lines);
  group.position.sub(center);
  const pivot = new THREE.Group();
  pivot.add(group);
  scene.add(pivot);

  let yaw = yaw0, pitch = pitch0, vYaw = 0, vPitch = 0, dragging = false, lx = 0, ly = 0, running = false, raf = 0;
  const dist = size * 2.35;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, dist * Math.max(1, 0.9 / camera.aspect));
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    vYaw = (e.clientX - lx) * 0.008; vPitch = (e.clientY - ly) * 0.006;
    yaw += vYaw; pitch = Math.max(-1.2, Math.min(1.2, pitch + vPitch));
    lx = e.clientX; ly = e.clientY;
  });
  const up = () => { dragging = false; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft') yaw -= 0.15; else if (k === 'ArrowRight') yaw += 0.15;
    else if (k === 'ArrowUp') pitch = Math.max(-1.2, pitch - 0.12); else if (k === 'ArrowDown') pitch = Math.min(1.2, pitch + 0.12);
    else return;
    e.preventDefault();
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = () => {
    if (!running) return;
    if (!dragging) { vYaw *= 0.92; vPitch *= 0.92; yaw += vYaw; pitch = Math.max(-1.2, Math.min(1.2, pitch + vPitch)); if (!reduce && Math.abs(vYaw) < 0.0005) yaw += 0.0015; }
    pivot.rotation.set(pitch, yaw, 0, 'YXZ');
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  return {
    start() { if (running) return; running = true; resize(); raf = requestAnimationFrame(tick); },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}
