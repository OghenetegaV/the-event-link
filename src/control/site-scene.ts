import * as THREE from "three";
import type { Zone } from "./model";

/**
 * The festival site as a white card model on a sand table, seen from above at an angle.
 * Each zone sits on its own pad. The pad takes the colour of the zone's status, so the model is also the status board.
 * Loaded only when the map is opened, and it rests when nothing is moving.
 */
export type Level = "act" | "watch" | "clear";
type Options = { canvas: HTMLCanvasElement; labels: Map<Zone, HTMLElement>; still: boolean; onPick: (z: Zone) => void };

const card = "#fbfaf6", sand = "#e9e3d5", path = "#f3efe5", shade = "#d8d1c0", ink = "#2a2d31", water = "#c9d9ea", blue = "#2440c4";
const padColour: Record<Level, string> = { clear: "#f8f5ee", watch: "#f6dfa6", act: "#f2c2bb" }, pinColour: Record<Level, string> = { clear: "#2f9e63", watch: "#e89a0c", act: "#c0392b" };
/** Where each zone sits on the table: centre and size, in metres divided by five or so. */
export const plots: Record<Zone, { x: number; z: number; w: number; d: number }> = {
  backstage: { x: 0.5, z: -11.2, w: 11, d: 3 },
  stage: { x: 0.5, z: -4.6, w: 13, d: 9 },
  expo: { x: -12.6, z: -5.4, w: 9.4, d: 10.6 },
  vip: { x: 13, z: -7.6, w: 8.6, d: 6.4 },
  catering: { x: 13, z: 2.6, w: 8.6, d: 9.6 },
  registration: { x: 0.5, z: 7.6, w: 13, d: 5.6 },
  logistics: { x: -12.6, z: 6.8, w: 9.4, d: 7.2 },
};

export function createSite({ canvas, labels, still, onPick }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200), table = new THREE.Group();
  scene.add(table);
  camera.position.set(34, 36, 40);
  camera.lookAt(0, 0.6, -0.6);

  scene.add(new THREE.HemisphereLight("#ffffff", "#cfc4aa", 1.05));
  const sun = new THREE.DirectionalLight("#fff1d8", 1.75);
  sun.position.set(-18, 34, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 1, far: 90 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (c: string) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 })).get(c)!;
  const put = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number, parent: THREE.Object3D, own = false) => {
    const m = new THREE.Mesh(g, own ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 }) : mat(c));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m);
    return m;
  };
  const edge = new THREE.LineBasicMaterial({ color: "#c9c1ae" });
  /** A block with its edges drawn in, like cut card. */
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, parent: THREE.Object3D) => { const g = new THREE.BoxGeometry(w, h, d), m = put(g, c, x, y + h / 2, z, parent); if (h > 0.3 && c !== sand) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edge)); return m; };
  const drum = (r: number, h: number, c: string, x: number, y: number, z: number, parent: THREE.Object3D, top = r) => put(new THREE.CylinderGeometry(top, r, h, 28), c, x, y + h / 2, z, parent);
  /** A pitched roof: a triangle pushed along the building. */
  const roof = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, parent: THREE.Object3D) => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return put(g, c, x, y, z, parent);
  };
  const palm = (x: number, z: number, s = 1) => { drum(0.11 * s, 1.5 * s, shade, x, 0, z, table, 0.07 * s); put(new THREE.IcosahedronGeometry(0.55 * s, 1), "#b9c7a4", x, 1.75 * s, z, table).scale.y = 0.55; };

  // The table, the creek along the back and the paths between zones.
  box(41, 0.8, 31, sand, 0, -0.8, -0.6, table).castShadow = false;
  box(41, 0.1, 2.5, water, 0, -0.06, -14.85, table).castShadow = false;
  for (const [w, d, x, z] of [[1.6, 28, -6.9, -0.6], [1.6, 28, 7.8, -0.6], [40, 1.5, 0, 1.7], [3, 3.6, 0.5, 12.6]]) box(w, 0.04, d, path, x, 0, z, table).castShadow = false;
  for (const [x, z, s] of [[-19, -11.6, 1.2], [-18.6, 12.6, 1], [19, 9.6, 1.1], [19.2, -12, 0.9], [-6.9, 13, 0.9], [7.8, 13.2, 1], [-6.9, -12.4, 1.1], [18.6, -2.6, 1]]) palm(x, z, s);

  const groups = {} as Record<Zone, THREE.Group>, pads = {} as Record<Zone, THREE.Mesh>, rings = {} as Record<Zone, THREE.Mesh>, pins = {} as Record<Zone, THREE.Group>;
  for (const z of Object.keys(plots) as Zone[]) {
    const p = plots[z], g = new THREE.Group();
    g.position.set(p.x, 0, p.z); g.userData.zone = z; table.add(g); groups[z] = g;
    rings[z] = put(new THREE.BoxGeometry(p.w + 0.5, 0.12, p.d + 0.5), blue, 0, 0.03, 0, g); rings[z].visible = false; rings[z].castShadow = false;
    pads[z] = put(new THREE.BoxGeometry(p.w, 0.22, p.d), padColour.clear, 0, 0.11, 0, g, true); pads[z].castShadow = false;
    const pin = new THREE.Group();
    put(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), ink, 0, 0.8, 0, pin).castShadow = false;
    put(new THREE.SphereGeometry(0.46, 24, 16), pinColour.act, 0, 1.9, 0, pin, true);
    g.add(pin); pins[z] = pin;
  }
  const Y = 0.22;
  { // Main stage: deck, wings, roof, the LED wall and the crowd's floor.
    const g = groups.stage;
    box(7.4, 0.9, 3.2, card, 0, Y, -2.3, g); box(0.5, 4.2, 0.5, card, -3.9, Y, -3.4, g); box(0.5, 4.2, 0.5, card, 3.9, Y, -3.4, g); box(0.5, 4.2, 0.5, card, -3.9, Y, -1, g); box(0.5, 4.2, 0.5, card, 3.9, Y, -1, g);
    box(8.9, 0.36, 3.5, card, 0, Y + 4.2, -2.2, g); box(5.6, 2.5, 0.16, ink, 0, Y + 1.1, -3.5, g);
    box(1.1, 2.6, 0.9, card, -5.3, Y, -2.2, g); box(1.1, 2.6, 0.9, card, 5.3, Y, -2.2, g);
    box(10.6, 0.05, 4.6, path, 0, Y, 1.9, g).castShadow = false; box(1.5, 0.7, 1.2, card, 0, Y, 3.4, g);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) box(0.5, 0.12, 0.34, shade, -4.5 + c * 0.9, Y, 0.4 + r * 0.72, g).castShadow = false;
  }
  { const g = groups.backstage; for (const x of [-4, -1.4, 1.2]) box(2.2, 1.1, 1.5, card, x, Y, 0, g); box(2.8, 1.5, 1.7, card, 3.9, Y, 0, g); drum(0.07, 2.6, ink, 4.9, Y + 1.5, 0.4, g); }
  { // Exhibition hall, with The Forum tent in front of it.
    const g = groups.expo;
    box(7.6, 2.3, 5, card, 0, Y, -2.2, g); roof(7.6, 1.1, 5, card, 0, Y + 2.3, -2.2, g); box(1.6, 1.5, 0.12, ink, 0, Y, 0.34, g);
    drum(2.3, 1.4, card, 0.2, Y, 2.9, g); put(new THREE.ConeGeometry(2.6, 1.5, 28), card, 0.2, Y + 2.15, 2.9, g);
    for (const x of [-3.4, 3.6]) box(0.9, 0.7, 0.9, shade, x, Y, 3.6, g);
  }
  { const g = groups.vip; box(5.6, 1.6, 2.8, card, 0, Y, -1.3, g); box(6.2, 0.2, 3.3, card, 0, Y + 1.6, -1.2, g); box(6.6, 0.08, 2.2, path, 0, Y, 1.7, g).castShadow = false; for (const x of [-2.2, 0, 2.2]) { drum(0.05, 1.5, ink, x, Y, 1.7, g); put(new THREE.ConeGeometry(0.85, 0.36, 20), card, x, Y + 1.6, 1.7, g); } }
  { const g = groups.catering; for (const x of [-2.6, 0, 2.6]) { box(2.1, 1.5, 2.6, card, x, Y, -3, g); box(2.3, 0.12, 1, shade, x, Y + 1.5, -1.5, g); } for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) drum(0.44, 0.5, card, -2.7 + c * 1.8, Y, 0.6 + r * 1.5, g); box(7, 0.08, 0.3, shade, 0, Y, 4.3, g); }
  { // Registration: the gate, the marquee and its row of desks.
    const g = groups.registration;
    box(8.6, 1.3, 2.4, card, -1.4, Y, -0.8, g); roof(8.6, 0.9, 2.4, card, -1.4, Y + 1.3, -0.8, g);
    for (let i = 0; i < 6; i++) box(0.9, 0.55, 0.5, shade, -4.6 + i * 1.28, Y, 1, g);
    box(0.45, 2.8, 0.45, card, 3.9, Y, 1.8, g); box(0.45, 2.8, 0.45, card, 6, Y, 1.8, g); box(2.9, 0.5, 0.6, ink, 4.95, Y + 2.8, 1.8, g);
  }
  { const g = groups.logistics; for (const [x, z] of [[-3, -2.3], [-0.9, -2.3], [1.2, -2.3], [3.3, -2.3]]) box(1.5, 1.2, 1.9, card, x, Y, z, g); box(3.6, 1.3, 1.3, shade, -2, Y, 0.5, g); box(3.6, 1.3, 1.3, card, -2, Y + 1.3, 0.5, g); box(3.6, 1.3, 1.3, card, 2.1, Y, 0.5, g); box(2.6, 1.2, 1.1, card, 1.6, Y, 2.6, g); box(0.9, 0.9, 1.1, ink, 3.4, Y, 2.6, g); for (const x of [-4.5, 4.5]) box(0.08, 0.9, 6.6, shade, x, Y, 0, g); }

  const state = { levels: {} as Partial<Record<Zone, Level>>, picked: null as Zone | null, hover: null as Zone | null, turn: 0, aim: 0 };
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), v = new THREE.Vector3();
  const t0 = performance.now();
  let frame = 0, seen = true, gone = false;

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const a = w / h, half = Math.max(16.6, 25.6 / a); // fit the table's width on narrow screens and its depth on wide ones
    Object.assign(camera, { left: -half * a, right: half * a, top: half, bottom: -half });
    camera.updateProjectionMatrix();
    wake();
  }
  function draw(now: number) {
    frame = 0;
    if (gone) return;
    let moving = false;
    state.turn += (state.aim - state.turn) * 0.14;
    if (Math.abs(state.aim - state.turn) > 0.0005) moving = true;
    table.rotation.y = state.turn;
    for (const z of Object.keys(groups) as Zone[]) {
      const g = groups[z], want = state.picked === z ? 0.55 : state.hover === z ? 0.3 : 0;
      g.position.y += (want - g.position.y) * 0.2;
      if (Math.abs(want - g.position.y) > 0.002) moving = true;
      const level = state.levels[z] ?? "clear", pin = pins[z];
      pin.visible = level !== "clear";
      if (pin.visible && !still) { pin.position.y = 4.9 + Math.sin((now - t0) / 520 + plots[z].x) * 0.18; moving = true; } else pin.position.y = 4.9;
      const el = labels.get(z);
      if (el) { v.set(0, g.position.y + 0.3, plots[z].d / 2 + 0.2).applyMatrix4(g.matrixWorld).project(camera); el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * canvas.clientWidth}px, ${((1 - v.y) / 2) * canvas.clientHeight}px)`; }
    }
    renderer.render(scene, camera);
    if (moving && seen) wake();
  }
  function wake() { if (!frame && !gone) frame = requestAnimationFrame(draw); }
  const zoneAt = (e: PointerEvent): Zone | null => {
    const b = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    for (const hit of ray.intersectObjects(Object.values(groups), true)) { let o: THREE.Object3D | null = hit.object; while (o && !o.userData.zone) o = o.parent; if (o && hit.object.parent !== pins[o.userData.zone as Zone]) return o.userData.zone as Zone; }
    return null;
  };
  let drag: { x: number; turn: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => { drag = { x: e.clientX, turn: state.aim, moved: false }; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; if (drag.moved) { state.aim = Math.max(-0.6, Math.min(0.6, drag.turn + dx * 0.004)); canvas.style.cursor = "grabbing"; wake(); } return; }
    const z = zoneAt(e);
    if (z !== state.hover) { state.hover = z; canvas.style.cursor = z ? "pointer" : "grab"; wake(); }
  };
  const up = (e: PointerEvent) => { const was = drag; drag = null; canvas.style.cursor = "grab"; if (was && !was.moved) { const z = zoneAt(e); if (z) onPick(z); } };
  const leave = () => { if (state.hover) { state.hover = null; wake(); } };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointerleave", leave);
  canvas.style.cursor = "grab"; canvas.style.touchAction = "pan-y";
  const watch = new ResizeObserver(size); watch.observe(canvas);
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); eye.observe(canvas);
  size();

  return {
    /** Colours the pads and lifts the chosen zone. */
    set(levels: Record<Zone, Level>, picked: Zone | null) {
      state.levels = levels; state.picked = picked;
      for (const z of Object.keys(groups) as Zone[]) { (pads[z].material as THREE.MeshStandardMaterial).color.set(padColour[levels[z]]); rings[z].visible = picked === z; ((pins[z].children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set(pinColour[levels[z]]); }
      wake();
    },
    turn(by: number) { state.aim = Math.max(-0.6, Math.min(0.6, state.aim + by)); wake(); },
    dispose() {
      gone = true; cancelAnimationFrame(frame); watch.disconnect(); eye.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointerleave", leave);
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) { o.geometry.dispose(); for (const m of [o.material].flat()) m.dispose(); } });
      renderer.dispose();
    },
  };
}
