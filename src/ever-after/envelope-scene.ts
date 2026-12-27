import * as THREE from "three";

/**
 * A paper envelope: address side first, then it turns over, the flap lifts and the card slides out.
 * Loaded only when it's going to be used. The page underneath never depends on it.
 */
const W = 3, H = 2;
const paper = "#fbf6ee";

type Options = { canvas: HTMLCanvasElement; address: string[]; lilies: string; stamp: string; trims: [string, string]; fonts: { display: string; hand: string } };

const picture = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error("Picture didn't load"));
    img.src = src;
  });

function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, anisotropy: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

/** Faint fibres, so the paper doesn't look like plastic. */
function grain(anisotropy: number) {
  const t = drawn(256, 256, (c) => {
    c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256);
    let seed = 7;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 5000; n++) { const v = 105 + r() * 50; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1); }
  }, anisotropy);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  return t;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const part = (t: number, from: number, to: number) => smooth(Math.min(1, Math.max(0, (t - from) / (to - from))));

export async function createEnvelope({ canvas, address, lilies, stamp, trims, fonts }: Options) {
  const [liliesImg, stampImg, trimTop, trimBottom] = await Promise.all([picture(lilies), picture(stamp), picture(trims[0]), picture(trims[1]), document.fonts.load(`60px ${fonts.hand}`), document.fonts.load(`80px ${fonts.display}`), document.fonts.load(`italic 80px ${fonts.display}`)]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight("#ffffff", "#ead6d0", 2.15));
  const sun = new THREE.DirectionalLight("#fffaf4", 1.75);
  sun.position.set(-3, 4.2, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 11;
  sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  scene.add(sun);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#7c4038", opacity: 0.17 }));
  table.position.z = -0.6;
  table.receiveShadow = true;
  scene.add(table);

  const bump = grain(aniso);
  const sheet = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.93, bumpMap: bump, bumpScale: 0.35, side: THREE.DoubleSide, ...extra });
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], z = 0) => { const x = new THREE.Mesh(g, m); x.position.z = z; x.castShadow = x.receiveShadow = true; return x; };
  /** Stretches a picture over a flat shape by position, so the lining lines up between the flap and the inside. */
  const mapFlat = (g: THREE.BufferGeometry, x0: number, y0: number, w: number, h: number) => {
    const p = g.attributes.position;
    g.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [(p.getX(i) - x0) / w, (p.getY(i) - y0) / h]).flat(), 2));
    return g;
  };
  const poly = (points: [number, number][]) => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))));

  const envelope = new THREE.Group();
  scene.add(envelope);
  envelope.add(mesh(new THREE.BoxGeometry(W, H, 0.012), sheet(paper)));

  const front = drawn(1500, 1000, (c) => {
    c.fillStyle = paper; c.fillRect(0, 0, 1500, 1000);
    c.save(); c.translate(1235, 70); c.fillStyle = "#fff"; c.shadowColor = "rgba(70,40,30,.35)"; c.shadowBlur = 10; c.fillRect(0, 0, 200, 248); c.shadowBlur = 0;
    c.drawImage(stampImg, stampImg.width * 0.25, 0, stampImg.height * 0.76, stampImg.height, 13, 13, 174, 222);
    c.fillStyle = paper; for (let x = 0; x <= 200; x += 20) for (const y of [0, 248]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } for (let y = 0; y <= 248; y += 20.6) for (const x of [0, 200]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
    c.restore();
    c.strokeStyle = c.fillStyle = "rgba(31,61,54,.72)"; c.lineWidth = 4;
    for (const r of [92, 62]) { c.beginPath(); c.arc(1130, 220, r, 0, 7); c.stroke(); }
    for (let n = 0; n < 4; n++) { c.beginPath(); for (let x = 0; x <= 230; x += 6) c.lineTo(1215 + x, 170 + n * 32 + Math.sin(x / 13) * 7); c.stroke(); }
    c.textAlign = "center"; c.font = "700 30px sans-serif"; c.fillText("6 NOV", 1130, 216); c.fillText("2027", 1130, 248);
    c.textAlign = "left"; c.fillStyle = "#1f3d36";
    let size = 104; do c.font = `${(size -= 4)}px ${fonts.hand}`; while (size > 44 && Math.max(...address.map((a) => c.measureText(a).width)) > 1080);
    address.forEach((line, n) => c.fillText(line, 210 + n * 34, 560 + n * size * 1.35));
  }, aniso);
  const addressSide = mesh(new THREE.PlaneGeometry(W, H), sheet("#fff", { map: front, side: THREE.FrontSide }), -0.0075);
  addressSide.rotation.y = Math.PI;
  envelope.add(addressSide);

  const lining = drawn(1600, 1000, (c) => c.drawImage(liliesImg, 0, 0, 1600, 1000), aniso);
  const inside = mesh(mapFlat(new THREE.PlaneGeometry(W - 0.1, H - 0.08), -W / 2, -H / 2, W, H), sheet("#fff", { map: lining }), 0.009);
  envelope.add(inside);

  const cw = W - 0.22, ch = H - 0.2;
  const cardFace = drawn(1500, Math.round((1500 * ch) / cw), (c) => {
    const h = c.canvas.height;
    c.fillStyle = "#fffaf1"; c.fillRect(0, 0, 1500, h);
    for (const [x, y] of [[1300, 120], [200, h - 120]]) { const wash = c.createRadialGradient(x, y, 0, x, y, 620); wash.addColorStop(0, "#fbe6e1"); wash.addColorStop(1, "rgba(251,230,225,0)"); c.fillStyle = wash; c.fillRect(0, 0, 1500, h); }
    // Gilded lace, as on the invitation page: two rules with a row of scallops between them.
    c.strokeStyle = c.fillStyle = "#a9823f"; c.lineWidth = 3; c.strokeRect(34, 34, 1432, h - 68); c.lineWidth = 2; c.strokeRect(74, 74, 1352, h - 148);
    const scallops = (length: number) => { const n = Math.round(length / 24), r = length / n / 2; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(r + i * 2 * r, 0, r, 0, Math.PI); c.stroke(); c.beginPath(); c.arc(r + i * 2 * r, 1, 2.6, 0, 7); c.fill(); } };
    for (const [x, y, turn, length] of [[34, 44, 0, 1432], [1456, 34, 1, h - 68], [1466, h - 44, 2, 1432], [44, h - 34, 3, h - 68]]) { c.save(); c.translate(x, y); c.rotate((turn * Math.PI) / 2); scallops(length); c.restore(); }
    c.drawImage(trimTop, 0, 0, 520, 520); c.drawImage(trimBottom, 980, h - 520, 520, 520);
    c.textAlign = "center"; c.fillStyle = "#1f3d36";
    c.font = `210px ${fonts.display}`; const a = c.measureText("Amara").width, d = c.measureText("Daniel").width;
    c.font = `italic 210px ${fonts.display}`; const m = c.measureText("&").width;
    const k = Math.min(1, 1010 / (a + d + m + 90)), y = h * 0.53;
    c.save(); c.translate(750, y); c.scale(k, k); c.textAlign = "left"; let x = -(a + d + m + 90) / 2;
    c.font = `210px ${fonts.display}`; c.fillText("Amara", x, 0); x += a + 45;
    c.fillStyle = "#a92b4a"; c.font = `italic 210px ${fonts.display}`; c.fillText("&", x, 0); x += m + 45;
    c.fillStyle = "#1f3d36"; c.font = `210px ${fonts.display}`; c.fillText("Daniel", x, 0); c.restore();
    c.font = `italic 50px ${fonts.display}`; c.fillText("With full hearts, we ask you to be with us", 750, h * 0.33 );
    c.font = `54px ${fonts.display}`; c.fillText("6 November 2027, Cape Town", 750, h * 0.66);
  }, aniso);
  const edge = sheet("#fffaf1");
  const card = mesh(new THREE.BoxGeometry(cw, ch, 0.014), [edge, edge, edge, edge, sheet("#fff", { map: cardFace, bumpScale: 0.2 }), edge], 0.022);
  envelope.add(card);

  const fold = 0.035;
  for (const s of [-1, 1]) envelope.add(mesh(poly([[(s * W) / 2, H / 2], [s * 0.02, -0.08], [(s * W) / 2, -H / 2]]), sheet("#f6efe5"), fold));
  envelope.add(mesh(poly([[-W / 2, -H / 2], [-0.09, 0.06], [0, 0.1], [0.09, 0.06], [W / 2, -H / 2]]), sheet(paper), fold + 0.008));

  const flap = new THREE.Group();
  flap.position.set(0, H / 2, fold + 0.016);
  const depth = 1.26, outline = new THREE.Shape();
  outline.moveTo(-W / 2, 0); outline.lineTo(-0.16, -depth + 0.1); outline.quadraticCurveTo(0, -depth - 0.03, 0.16, -depth + 0.1); outline.lineTo(W / 2, 0);
  flap.add(mesh(new THREE.ShapeGeometry(outline, 16), sheet(paper, { side: THREE.FrontSide })));
  const under = mapFlat(new THREE.ShapeGeometry(outline, 16), W / 2, -W * 0.62, -W, W * 0.625);
  const underside = mesh(under, sheet("#fff", { map: lining, side: THREE.BackSide }), -0.002);
  flap.add(underside);

  // Sealing wax: an uneven disc with a pressed centre.
  const wax = new THREE.MeshPhysicalMaterial({ color: "#9c2142", roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.4 });
  const blob = new THREE.Shape(Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * Math.PI * 2, r = 0.25 + Math.sin(a * 3 + 1) * 0.012 + Math.sin(a * 7) * 0.007 + Math.sin(a * 2) * 0.012; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
  const seal = new THREE.Group();
  seal.position.set(0, -depth + 0.13, 0.002);
  seal.add(mesh(new THREE.ExtrudeGeometry(blob, { depth: 0.018, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.026, bevelSegments: 6, curveSegments: 4 }), wax, 0.01));
  const ring = mesh(new THREE.TorusGeometry(0.195, 0.013, 10, 64), wax, 0.055);
  seal.add(ring);
  const mark = drawn(256, 256, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `italic 700 190px ${fonts.display}`; c.fillText("&", 128, 138); }, aniso);
  mark.colorSpace = THREE.NoColorSpace;
  const stampFace = mesh(new THREE.CircleGeometry(0.185, 40), new THREE.MeshPhysicalMaterial({ color: "#9c2142", roughness: 0.36, clearcoat: 0.5, bumpMap: mark, bumpScale: 9, emissiveMap: mark, emissive: "#5c1428", emissiveIntensity: 0.9 }), 0.0565);
  seal.add(stampFace);
  flap.add(seal);
  envelope.add(flap);

  let distance = 8;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    distance = Math.max(3.55 / (2 * half * camera.aspect), 4.5 / (2 * half));
    camera.updateProjectionMatrix();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  let started = 0, frame = 0, dead = false;
  let finish: () => void = () => {};
  const pointer = { x: 0, y: 0 };
  const move = (e: PointerEvent) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; };
  addEventListener("pointermove", move, { passive: true });
  const length = 5200;

  function pose(t: number, now: number) {
    const turn = part(t, 0, 0.24), lift = part(t, 0.27, 0.48), slide = part(t, 0.46, 0.68), forward = part(t, 0.68, 0.96);
    envelope.rotation.y = Math.PI * (1 - turn) + pointer.x * 0.22 * (1 - forward);
    envelope.rotation.x = -0.12 * (1 - forward) + pointer.y * 0.14 * (1 - forward);
    envelope.rotation.z = -0.035 * (1 - turn);
    envelope.position.y = Math.sin(now / 1500) * 0.025 * (t ? 0 : 1) + 0.2 - lift * 0.75 - forward * 4.8;
    envelope.position.z = Math.sin(turn * Math.PI) * 0.6;
    flap.rotation.x = -lift * Math.PI * 1.025;
    // Once open, the flap belongs behind the card.
    flap.position.z = fold + 0.016 - part(t, 0.4, 0.47) * 0.045;
    card.position.y = slide * 1.72 + forward * (4.8 + 0.75 - 1.72);
    card.position.z = 0.022 + forward * 0.75;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
  }
  function loop(now: number) {
    if (dead) return;
    const t = started ? Math.min(1, (now - started) / length) : 0;
    pose(t, now);
    renderer.render(scene, camera);
    if (t >= 1) return finish();
    frame = requestAnimationFrame(loop);
  }
  frame = requestAnimationFrame(loop);

  return {
    open: () => new Promise<void>((done) => { finish = done; started = performance.now(); }),
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      watcher.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.bumpMap?.dispose(); m.dispose(); }
      });
      renderer.dispose();
      finish();
    },
  };
}
