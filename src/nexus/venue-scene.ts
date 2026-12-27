import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { themes } from "./model";
import { places, size, stands, type Level, type Place, type Spot } from "./venue";

/**
 * The building at night, drawn as a glass model on a dark table.
 * Rooms light up in the colour of what's on, and every point of light is one person.
 * Loaded only when it's about to be shown. It rests when it's off screen or nothing is moving.
 */
export type View = "both" | Level;
/** Where the building sits in the picture: how far its centre is pushed (as a share of the canvas), and how much of the canvas it may fill. */
export type Frame = { x: number; y: number; w: number; h: number };
type Options = { canvas: HTMLCanvasElement; labels: Map<string, HTMLElement>; people: number; still: boolean; onPick: (id: string) => void; stage?: boolean; frame?: (w: number, h: number) => Frame };

const lift = 17, roof = lift + 5.4;
const night = "#0a110f", idle = "#3e5a50", frost = "#e6fff5";
const X = (x: number) => x - size.w / 2, Z = (y: number) => y - size.h / 2;
const ease = (t: number) => t * t * (3 - 2 * t);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

export function createVenue({ canvas, labels, people, still, onPick, stage = false, frame: frameOf = () => ({ x: 0, y: 0, w: 1, h: 1 }) }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const ratio = Math.min(devicePixelRatio, innerWidth < 768 ? 1.75 : 2);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(night);
  const camera = new THREE.PerspectiveCamera(22, 1, 10, 600);

  // Light only spreads from things that are lit, so the glow is drawn in a second pass over the finished picture.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setPixelRatio(ratio);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.9, 0.5));
  composer.addPass(new OutputPass());

  const levels = [new THREE.Group(), new THREE.Group()];
  levels.forEach((g) => scene.add(g));
  type Room = { place: Place; floor: THREE.MeshBasicMaterial; glass: THREE.ShaderMaterial; edge: THREE.LineBasicMaterial; screen?: THREE.MeshBasicMaterial; want: THREE.Color; power: number; aim: number; hue: THREE.Color };
  const rooms: Room[] = [], targets: THREE.Mesh[] = [];
  const fade: { m: THREE.Material & { opacity: number }; full: number; level: number }[] = [];
  const own = <T extends THREE.Material>(m: T, level: number) => { m.transparent = true; fade.push({ m: m as T & { opacity: number }, full: m.opacity, level }); return m; };
  const outline = (g: THREE.BufferGeometry, colour: string, opacity: number, level: number) => new THREE.LineSegments(new THREE.EdgesGeometry(g), own(new THREE.LineBasicMaterial({ color: colour, opacity }), level));

  // The table it stands on: a faint grid that fades into the dark, and a pool of light under the building.
  const table = new THREE.Mesh(new THREE.PlaneGeometry(640, 640), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: "varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec2 p; void main(){ float d = length(p * vec2(0.75, 1.0)); vec2 c = p / 6.0; vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c); float line = 1.0 - min(min(g.x, g.y), 1.0); float pool = pow(max(0.0, 1.0 - d / 120.0), 2.2) * 0.34; gl_FragColor = vec4(mix(vec3(0.07, 0.75, 0.52), vec3(0.72, 1.0, 0.88), line * 0.6), line * 0.07 * smoothstep(170.0, 24.0, d) + pool); }",
  }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.66;
  scene.add(table);

  for (const n of [0, 1] as const) {
    const g = box(size.w + 1.6, 0.6, size.h + 1.6);
    const slab = new THREE.Mesh(g, own(new THREE.MeshBasicMaterial({ color: n ? "#9fe8cb" : "#0d1613", opacity: n ? 0.05 : 1, depthWrite: !n }), n));
    const rim = outline(g, n ? "#3f6b5b" : "#2f4a40", 1, n);
    slab.position.y = rim.position.y = -0.34;
    levels[n].add(slab, rim);
  }
  for (const place of places) {
    const hall = place.kind === "hall", tall = hall ? 3.8 : 1.15;
    const cx = X(place.x + place.w / 2), cz = Z(place.y + place.h / 2);
    const floor = own(new THREE.MeshBasicMaterial({ color: "#121c18", opacity: place.level ? 0.5 : 1, depthWrite: !place.level }), place.level);
    const mesh = new THREE.Mesh(box(place.w - 0.25, 0.14, place.h - 0.25), floor);
    mesh.position.set(cx, 0.04, cz);
    mesh.userData.id = place.id;
    targets.push(mesh);
    const edge = own(new THREE.LineBasicMaterial({ color: idle, opacity: 0.9 }), place.level);
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(box(place.w - 0.25, tall, place.h - 0.25)), edge);
    lines.position.set(cx, tall / 2, cz);
    // Glass walls. Unlit, they barely catch the light; lit, colour rises from the floor and thins towards the ceiling.
    const glass = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { colour: { value: new THREE.Color(frost) }, power: { value: 0 }, see: { value: 1 } },
      vertexShader: `varying float h; void main(){ h = position.y / ${tall.toFixed(2)} + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: "varying float h; uniform vec3 colour; uniform float power; uniform float see; void main(){ float rise = pow(1.0 - h, 1.7); gl_FragColor = vec4(mix(vec3(0.38, 0.62, 0.54), colour, min(1.0, power * 2.0)), (0.03 + rise * power * 0.42) * see); }",
    });
    const walls = new THREE.Mesh(box(place.w - 0.25, tall, place.h - 0.25), glass);
    walls.position.copy(lines.position);
    levels[place.level].add(mesh, lines, walls);
    const room: Room = { place, floor, glass, edge, want: new THREE.Color("#121c18"), power: 0, aim: 0, hue: new THREE.Color(frost) };
    if (hall) {
      // Every hall has a stage and a screen at the end its seats face.
      const deep = Math.min(2.4, place.h * 0.16), wide = place.w * 0.62;
      const plinth = new THREE.Mesh(box(wide, 0.4, deep), own(new THREE.MeshBasicMaterial({ color: "#1b2a25", opacity: place.level ? 0.8 : 1 }), place.level));
      plinth.position.set(cx, 0.3, Z(place.y) + deep / 2 + 0.5);
      room.screen = own(new THREE.MeshBasicMaterial({ color: "#21332d" }), place.level);
      const screen = new THREE.Mesh(box(wide * 0.86, tall * 0.5, 0.12), room.screen);
      screen.position.set(cx, tall * 0.5, Z(place.y) + 0.55);
      levels[place.level].add(plinth, screen);
    }
    rooms.push(room);
  }
  for (const s of stands) {
    const g = box(s.w, 0.95, s.h);
    const m = new THREE.Mesh(g, own(new THREE.MeshBasicMaterial({ color: "#18251f" }), 0));
    const e = outline(g, "#4c7a68", 1, 0);
    m.position.set(X(s.x + s.w / 2), 0.56, Z(s.y + s.h / 2));
    e.position.copy(m.position);
    levels[0].add(m, e);
  }
  // The outline of the building, its columns and the lift shaft hold the two floors together.
  const shell = outline(box(size.w + 1.6, roof, size.h + 1.6), "#2c4a3f", 0.9, 1);
  shell.position.y = roof / 2 - 0.64;
  scene.add(shell);
  const posts: number[] = [];
  for (const [x, y] of [[20, 0], [40, 0], [20, 36], [40, 36], [0, 18], [60, 18], [36, 20.5], [39.5, 20.5], [36, 24.5], [39.5, 24.5]]) posts.push(X(x), 0, Z(y), X(x), lift, Z(y));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(posts, 3)), own(new THREE.LineBasicMaterial({ color: "#2c4a3f", opacity: 0.9 }), 1)));

  const now = new Float32Array(people * 3), from = new Float32Array(people * 3), to = new Float32Array(people * 3);
  const tint = new Float32Array(people * 3), tintTo = new Float32Array(people * 3), bright = new Float32Array(people), brightTo = new Float32Array(people), wait = new Float32Array(people), seed = new Float32Array(people);
  const outside = (n: number, a: Float32Array) => { a[n * 3] = X(30 + Math.sin(n) * 9); a[n * 3 + 1] = 0.4; a[n * 3 + 2] = Z(43 + (n % 9)); };
  for (let n = 0; n < people; n++) { outside(n, now); outside(n, to); outside(n, from); wait[n] = ((n * 7919) % 100) / 100; seed[n] = ((n * 104729) % 1000) / 1000; tint.fill(1, n * 3, n * 3 + 3); }
  const dots = new THREE.BufferGeometry();
  dots.setAttribute("position", new THREE.BufferAttribute(now, 3));
  dots.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
  dots.setAttribute("bright", new THREE.BufferAttribute(bright, 1));
  dots.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const crowd = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { scale: { value: 1 }, time: { value: 0 }, all: { value: 1 } },
    vertexShader: "attribute vec3 tint; attribute float bright; attribute float seed; varying vec3 c; varying float b; uniform float scale; uniform float time; uniform float all; void main(){ c = tint; b = bright * all * (0.78 + 0.22 * sin(time * (0.7 + seed) + seed * 40.0)); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = scale * (0.8 + seed * 0.45) / -p.z; }",
    fragmentShader: "varying vec3 c; varying float b; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = smoothstep(0.5, 0.18, d); float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.3; gl_FragColor = vec4(mix(c, vec3(1.0), core * 0.3), (core * 0.72 + halo) * b); }",
  });
  const cloud = new THREE.Points(dots, crowd);
  cloud.frustumCulled = false;
  scene.add(cloud);

  let yaw = -0.52, yawTo = yaw, tilt = stage ? 0.5 : 0.6, tiltTo = tilt, near = 1, nearTo = 1;
  const centre = new THREE.Vector3(0, lift / 2 - 1, 0), centreTo = centre.clone();
  const see = [1, 1], seeTo = [1, 1];
  let view: View = "both", chosen = "", travel = 1, frame = 0, dead = false, last = 0, clock = 0, seen = true;
  // The building assembles itself once, when it first appears.
  let built = still ? 1 : 0;
  let px = 0, py = 0, pxTo = 0, pyTo = 0, shape: Frame = frameOf(1, 1);
  const lively = stage && !still;
  const colour = new THREE.Color(), white = new THREE.Color(frost), grey = new THREE.Color(idle), v = new THREE.Vector3();

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    shape = frameOf(w, h);
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -shape.x * w, -shape.y * h, w, h);
    crowd.uniforms.scale.value = Math.max(h * shape.h, 380) * ratio * 2.1;
    wake();
  }
  function step(t: number) {
    frame = 0;
    if (dead) return;
    const dt = Math.min(50, t - last || 16);
    last = t; clock += dt;
    const k = still ? 1 : 1 - Math.exp(-dt / 170);
    let moving = false;
    if (built < 1) { built = Math.min(1, built + dt / 2800); moving = true; }
    const up = 1 - Math.pow(1 - built, 4);
    levels[1].position.y = lift * (0.22 + 0.78 * up);
    shell.scale.y = 0.3 + 0.7 * up;
    shell.position.y = (roof * shell.scale.y) / 2 - 0.64;
    crowd.uniforms.all.value = ease(Math.min(1, Math.max(0, built * 2.2 - 1)));
    crowd.uniforms.time.value = clock / 1000;

    yaw += (yawTo - yaw) * k; tilt += (tiltTo - tilt) * k; near += (nearTo - near) * k; centre.lerp(centreTo, k);
    const soft = 1 - Math.exp(-dt / 500);
    px += (pxTo - px) * soft; py += (pyTo - py) * soft;
    if (Math.abs(yawTo - yaw) + Math.abs(tiltTo - tilt) + Math.abs(nearTo - near) + Math.abs(pxTo - px) + Math.abs(pyTo - py) > 0.0008 || centre.distanceTo(centreTo) > 0.01) moving = true;
    for (const n of [0, 1]) { see[n] += (seeTo[n] - see[n]) * k; if (Math.abs(seeTo[n] - see[n]) > 0.004) moving = true; }
    for (const f of fade) f.m.opacity = f.full * see[f.level];
    for (const r of rooms) {
      r.floor.color.lerp(r.want, k); r.power += (r.aim - r.power) * k;
      if (Math.abs(r.aim - r.power) > 0.003) moving = true;
      r.glass.uniforms.power.value = r.power; r.glass.uniforms.see.value = see[r.place.level];
      const picked = r.place.id === chosen;
      r.edge.color.copy(picked ? white : grey).lerp(r.hue, picked ? 0 : Math.min(1, r.power * 1.5));
      r.screen?.color.set("#21332d").lerp(r.hue, Math.min(0.85, r.power * 1.5));
    }
    if (travel < 1) {
      travel = still ? 1 : Math.min(1, travel + dt / 2100);
      moving = true;
      for (let n = 0; n < people; n++) {
        const q = ease(Math.min(1, Math.max(0, travel * 1.9 - wait[n] * 0.9))), i = n * 3;
        now[i] = from[i] + (to[i] - from[i]) * q;
        now[i + 2] = from[i + 2] + (to[i + 2] - from[i + 2]) * q;
        now[i + 1] = from[i + 1] + (to[i + 1] - from[i + 1]) * q + Math.sin(q * Math.PI) * 1.6;
        for (let c = 0; c < 3; c++) tint[i + c] += (tintTo[i + c] - tint[i + c]) * q;
      }
    }
    for (let n = 0; n < people; n++) { const a = brightTo[n] * see[to[n * 3 + 1] > lift * 0.5 ? 1 : 0]; bright[n] += (a - bright[n]) * k; }
    dots.attributes.position.needsUpdate = dots.attributes.tint.needsUpdate = dots.attributes.bright.needsUpdate = true;

    // Far enough back that the whole building fits its share of the picture, whatever the shape of the screen.
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const away = Math.max(76 / (2 * half * camera.aspect * shape.w), 60 / (2 * half * shape.h)) * near * (1.16 - 0.16 * up);
    const turn = yaw + (lively ? Math.sin(clock / 8200) * 0.13 : 0) - px * 0.07 - (1 - up) * 0.55, lean = tilt + py * 0.035;
    camera.position.set(centre.x + Math.sin(turn) * Math.cos(lean) * away, centre.y + Math.sin(lean) * away, centre.z + Math.cos(turn) * Math.cos(lean) * away);
    camera.lookAt(centre);
    composer.render();
    const { clientWidth: w, clientHeight: h } = canvas;
    for (const r of rooms) {
      const el = labels.get(r.place.id);
      if (!el) continue;
      v.set(X(r.place.x + r.place.w / 2), levels[r.place.level].position.y + (r.place.kind === "hall" ? 5.6 : 2.6), Z(r.place.y + r.place.h / 2)).project(camera);
      const shown = see[r.place.level] > 0.5 && built > 0.85;
      el.style.transform = `translate(-50%,-100%) translate(${(((v.x + 1) / 2) * w).toFixed(1)}px,${(((1 - v.y) / 2) * h).toFixed(1)}px)`;
      el.style.opacity = shown ? "1" : "0";
      el.style.visibility = shown ? "" : "hidden";
    }
    if (moving || lively) wake();
  }
  function wake() { if (!frame && !dead && seen) frame = requestAnimationFrame(step); }

  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; wake(); } });
  eye.observe(canvas);

  // Dragging sideways turns the building. Up and down still scrolls the page.
  let start: { x: number; y: number; yaw: number; tilt: number; moved: boolean } | null = null;
  const ray = new THREE.Raycaster();
  const down = (e: PointerEvent) => { start = { x: e.clientX, y: e.clientY, yaw: yawTo, tilt: tiltTo, moved: false }; };
  const move = (e: PointerEvent) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 6) return;
    if (!start.moved) { start.moved = true; canvas.setPointerCapture(e.pointerId); }
    yawTo = start.yaw - dx * 0.006;
    if (e.pointerType === "mouse") tiltTo = Math.min(1.35, Math.max(0.28, start.tilt + dy * 0.004));
    wake();
  };
  const up = (e: PointerEvent) => {
    if (start && !start.moved && e.type === "pointerup") {
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
      const hit = ray.intersectObjects(targets.filter((m) => see[placeLevel(m.userData.id)] > 0.5))[0];
      if (hit) onPick(hit.object.userData.id);
    }
    start = null;
  };
  const placeLevel = (id: string) => places.find((p) => p.id === id)?.level ?? 0;
  // On the opening screen, the building leans a little towards the pointer.
  const drift = (e: PointerEvent) => { if (e.pointerType !== "mouse" || start) return; pxTo = (e.clientX / innerWidth) * 2 - 1; pyTo = (e.clientY / innerHeight) * 2 - 1; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  if (lively) window.addEventListener("pointermove", drift, { passive: true });

  function aim() {
    const p = places.find((x) => x.id === chosen);
    if (p) { centreTo.set(X(p.x + p.w / 2) * 0.45, p.level * lift + 1, Z(p.y + p.h / 2) * 0.45); nearTo = 0.8; }
    else { centreTo.set(0, view === "both" ? lift / 2 - 1 : view * lift, 0); nearTo = view === "both" ? 1 : 0.84; }
    wake();
  }
  return {
    /** Lights the rooms that are in use and sends everybody where they're going. */
    show(spots: (Spot | null)[], lit: Map<string, string>) {
      for (const r of rooms) {
        const hue = lit.get(r.place.id);
        if (hue) { r.hue.set(hue); r.want.set(hue).multiplyScalar(0.34); r.glass.uniforms.colour.value.set(hue); r.aim = 0.6; }
        else { r.want.set("#121c18"); r.aim = 0; }
      }
      from.set(now);
      for (let n = 0; n < people; n++) {
        const s = spots[n];
        if (s) { to[n * 3] = X(s.x); to[n * 3 + 1] = s.level * lift + 0.55; to[n * 3 + 2] = Z(s.y); colour.set(s.theme ? themes[s.theme].colour : "#c9f5e3"); brightTo[n] = s.theme ? 1 : 0.7; }
        else { outside(n, to); colour.set("#c9f5e3"); brightTo[n] = 0; }
        tintTo[n * 3] = colour.r; tintTo[n * 3 + 1] = colour.g; tintTo[n * 3 + 2] = colour.b;
      }
      travel = 0;
      wake();
    },
    view(next: View) { view = next; seeTo[0] = next === 1 ? 0.12 : 1; seeTo[1] = next === 0 ? 0 : 1; aim(); },
    choose(id: string) { chosen = id; aim(); },
    turn(by: number) { yawTo += by; wake(); },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      eye.disconnect();
      for (const [t, f] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) canvas.removeEventListener(t, f);
      window.removeEventListener("pointermove", drift);
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Points) { o.geometry.dispose(); for (const m of [o.material].flat()) m.dispose(); } });
      composer.dispose();
      renderer.dispose();
    },
  };
}
