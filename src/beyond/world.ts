import * as THREE from "three";
import { exhibits, partners, tables } from "./data";
import { buildForm, clear, daylight, hasForm, type Form } from "./forms";
import { spaceIds, spaces, type Space } from "./model";

/**
 * The exhibition as one place: an atrium with six open rooms around it, standing in daylight.
 * The camera only ever rests in three kinds of spot (the whole plan, a room, one exhibit), so a visitor can't get lost.
 * Everything that can be chosen here is also an ordinary button on the page, so the canvas is never the only way in.
 */
export type View = { kind: "plan" } | { kind: "space"; space: Space } | { kind: "exhibit"; id: string };
export type Layout = "side" | "bottom" | "none";
type Options = { canvas: HTMLCanvasElement; labels: Map<string, HTMLElement>; still: boolean; lite: boolean; auto?: boolean; font: string; screen: { kicker: string; title: string }; onPick: (key: string) => void };

const BG = "#e9e6df", R = 23, W = 17, D = 11, FOV = 34, K = 1.25;
const slots: [number, number][] = [[-6, 0.2], [-2.05, -1.5], [2.05, -1.5], [6, 0.2]];
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createWorld({ canvas, labels, still, lite, auto, font, screen, onPick }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400), free = daylight(renderer, scene);
  scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 70, 200);
  scene.add(new THREE.HemisphereLight("#ffffff", "#d6cfbf", 0.8));
  const sun = new THREE.DirectionalLight("#fff3df", 2.1); sun.position.set(-26, 46, 22); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 5, far: 130 }); sun.shadow.radius = lite ? 3 : 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; scene.add(sun);

  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (c: string, rough = 0.9) => mats.get(c + rough) ?? mats.set(c + rough, new THREE.MeshStandardMaterial({ color: c, roughness: rough })).get(c + rough)!;
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, shadow = true) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = shadow; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, parent: THREE.Object3D, shadow = true) => put(new THREE.BoxGeometry(w, h, d), mat(c), x, y + h / 2, z, parent, shadow);
  const drum = (r: number, h: number, c: string, x: number, y: number, z: number, parent: THREE.Object3D, top = r, shadow = true) => put(new THREE.CylinderGeometry(top, r, h, 48), mat(c), x, y + h / 2, z, parent, shadow);

  /** Words painted on a wall. Drawn once the page's own typeface has loaded, so the walls match the page. */
  const signs: (() => void)[] = [];
  function sign(w: number, h: number, draw: (c: CanvasRenderingContext2D, pw: number, ph: number) => void) {
    const el = document.createElement("canvas"), k = lite ? 96 : 128; el.width = Math.round(w * k); el.height = Math.round(h * k);
    const tex = new THREE.CanvasTexture(el); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = lite ? 2 : 8;
    const paint = () => { const c = el.getContext("2d")!; c.clearRect(0, 0, el.width, el.height); draw(c, el.width, el.height); tex.needsUpdate = true; };
    paint(); signs.push(paint);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  }
  const type = (c: CanvasRenderingContext2D, px: number, weight = 700, stretch = "100%") => { c.font = `${weight} ${px}px ${font}`; (c as unknown as { fontStretch: string }).fontStretch = stretch; c.textBaseline = "alphabetic"; };

  // The ground, the atrium and the signpost at its middle.
  put(new THREE.CircleGeometry(260, 64), mat(BG, 1), 0, -0.42, 0, scene, false).rotation.x = -Math.PI / 2;
  drum(7, 0.4, "#f7f5f0", 0, -0.4, 0, scene);
  const inlay = put(new THREE.RingGeometry(5.3, 5.42, 96), mat("#0e0e0e"), 0, 0.012, 0, scene, false); inlay.rotation.x = -Math.PI / 2;
  drum(0.09, 5.4, "#0e0e0e", 0, 0, 0, scene); drum(0.9, 0.12, "#0e0e0e", 0, 0, 0, scene);

  const rooms = {} as Record<Space, THREE.Group>, anchors = new Map<string, { at: THREE.Vector3; space: Space | null }>(), forms = new Map<string, { form: Form; spin: THREE.Group; top: THREE.Vector3; space: Space; h: number }>(), front = {} as Record<Space, THREE.Vector3>;
  const world = (g: THREE.Object3D, x: number, y: number, z: number) => g.localToWorld(new THREE.Vector3(x, y, z));
  spaceIds.forEach((id, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2, sp = spaces[id], g = new THREE.Group();
    g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); g.userData.key = `space:${id}`; scene.add(g); rooms[id] = g; g.updateMatrixWorld(true);
    front[id] = new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a));
    box(W + 1, 0.4, D + 1, "#f7f5f0", 0, -0.4, 0, g); box(W + 1, 0.41, 0.3, sp.colour, 0, -0.4, D / 2 + 0.35, g, false);
    box(3, 0.3, R - 7 - D / 2 - 0.5, "#f7f5f0", 0, -0.4, (D / 2 + 0.5 + R - 7) / 2, g, false);
    box(W, 6.2, 0.5, sp.colour, 0, 0, -D / 2 - 0.25, g);
    const title = sign(W - 1.2, 2.2, (c, pw, ph) => { c.fillStyle = sp.ink; type(c, ph * 0.5, 800, "112%"); c.fillText(sp.name, 0, ph * 0.58); type(c, ph * 0.15, 500); c.globalAlpha = 0.85; c.fillText(`0${i + 1}  /  ${sp.about}`, ph * 0.02, ph * 0.86); c.globalAlpha = 1; });
    title.position.set(0, 4.9, -D / 2 + 0.012); g.add(title);
    // The signpost's arm for this room.
    const arm = box(1.7, 0.42, 0.06, sp.colour, 0, 0, 0, scene); arm.position.set(front[id].x * -1.02, 4.9 - i * 0.52, front[id].z * -1.02); arm.rotation.y = -a;
    anchors.set(`space:${id}`, { at: world(g, 0, 7.3, -D / 2), space: null });

    if (id === "gallery" || id === "showcase" || id === "installations") {
      exhibits.filter((x) => x.space === id).forEach((x, k) => {
        if (!hasForm(x.id)) return;
        const [sx, sz] = slots[k], big = id === "installations", stand = new THREE.Group(); stand.position.set(sx, 0, sz); stand.scale.setScalar(K); stand.userData.key = `exhibit:${x.id}`; g.add(stand);
        drum(big ? 1.6 : 1.45, 0.3, "#fdfcf9", 0, 0, 0, stand);
        const spin = new THREE.Group(), form = buildForm(x.id); spin.position.y = 0.3; spin.rotation.y = -sx * 0.07; spin.add(form.group); stand.add(spin); stand.updateMatrixWorld(true);
        if (x.id === "moon") form.power?.(true);
        forms.set(x.id, { form, spin, top: world(stand, 0, 0.3, 0), space: id, h: form.height * K });
        anchors.set(`exhibit:${x.id}`, { at: world(stand, 0, 0.3 + form.height + 0.3, 0), space: id });
      });
    }
    if (id === "theatre") {
      const s = sign(10.6, 3.5, (c, pw, ph) => { c.fillStyle = "#100d1c"; c.fillRect(0, 0, pw, ph); c.fillStyle = "#cfe82e"; c.beginPath(); c.arc(ph * 0.14, ph * 0.2, ph * 0.026, 0, 7); c.fill(); c.fillStyle = "#ffffff"; type(c, ph * 0.075, 600); c.fillText(screen.kicker.toUpperCase(), ph * 0.2, ph * 0.227); type(c, ph * 0.2, 700, "104%"); const words = screen.title.split(" "); let line = "", y = ph * 0.56; for (const w of words) { if (c.measureText(`${line} ${w}`).width > pw * 0.86 && line) { c.fillText(line, ph * 0.11, y); y += ph * 0.235; line = w; } else line = line ? `${line} ${w}` : w; } c.fillText(line, ph * 0.11, y); });
      s.position.set(0, 2.15, -D / 2 + 0.014); g.add(s);
      [0.4, 2].forEach((z, k) => { for (let j = 0; j < 9 - k; j++) { const x = (j - (8 - k) / 2) * 1.45; box(0.95, 0.4, 0.7, "#fdfcf9", x, 0, z, g); box(0.95, 0.36, 0.12, sp.colour, x, 0.4, z + 0.29, g); } });
      anchors.set("link:programme", { at: world(g, 6.95, 2.5, -D / 2 + 0.4), space: id });
    }
    if (id === "pavilion") partners.forEach((p, k) => {
      const t = new THREE.Group(); t.position.set((k - 1.5) * 3.8, 0, -1.6 + Math.abs(k - 1.5) * 0.75); t.scale.setScalar(1.12); t.rotation.y = -(k - 1.5) * 0.16; t.userData.key = `partner:${p.id}`; g.add(t);
      box(2.3, 4, 0.7, p.colour, 0, 0, 0, t); drum(1.55, 0.12, "#fdfcf9", 0, 0, 0, t);
      const s = sign(2.1, 3.7, (c, pw, ph) => { c.fillStyle = "#ffffff"; type(c, pw * 0.062, 500); c.globalAlpha = 0.8; c.fillText(p.role.toUpperCase(), pw * 0.07, ph * 0.09); c.globalAlpha = 1; let px = pw * 0.2; type(c, px, 800, "100%"); while (c.measureText(p.name).width > pw * 0.86) type(c, (px -= 2), 800, "100%"); c.fillText(p.name, pw * 0.07, ph * 0.93); });
      s.position.set(0, 2, 0.352); t.add(s); t.updateMatrixWorld(true);
      anchors.set(`partner:${p.id}`, { at: world(t, 0, 4.5, 0), space: id });
    });
    if (id === "lounge") tables.forEach((tb, k) => {
      const t = new THREE.Group(); t.position.set((k - 1) * 5.6, 0, -0.9 + Math.abs(k - 1) * 0.9); t.scale.setScalar(1.45); t.userData.key = `table:${tb.id}`; g.add(t);
      drum(0.035, 3.3, "#0e0e0e", (k - 1) * 5.6 + 2.3, 0, -4.1, g); put(new THREE.SphereGeometry(0.62, 32, 24), new THREE.MeshStandardMaterial({ color: "#fffaf0", emissive: "#ffe9c4", emissiveIntensity: 0.55, roughness: 1 }), (k - 1) * 5.6 + 2.3, 3.3, -4.1, g);
      const rug = put(new THREE.CircleGeometry(2.1, 48), mat("#ffd3e2", 1), 0, 0.006, 0, t, false); rug.rotation.x = -Math.PI / 2;
      drum(0.08, 0.76, "#0e0e0e", 0, 0, 0, t); drum(0.5, 0.04, "#0e0e0e", 0, 0, 0, t); drum(1.05, 0.07, "#fdfcf9", 0, 0.76, 0, t);
      for (let j = 0; j < 5; j++) { const b = (j / 5) * Math.PI * 2 + k; drum(0.3, 0.5, j % 2 ? sp.colour : "#0e0e0e", Math.cos(b) * 1.55, 0, Math.sin(b) * 1.55, t, 0.26); }
      t.updateMatrixWorld(true); anchors.set(`table:${tb.id}`, { at: world(t, 0, 1.75, 0), space: id });
    });
    if (id === "lounge" || id === "pavilion") for (const sx of [-1, 1]) { drum(0.42, 0.7, "#fdfcf9", sx * 7.6, 0, 3.9, g, 0.5); put(new THREE.IcosahedronGeometry(0.75, 1), mat("#7fa07a", 1), sx * 7.6, 1.5, 3.9, g).scale.y = 1.25; }
  });
  document.fonts?.ready.then(() => { if (!gone) { signs.forEach((p) => p()); draw(); } });

  // Where the camera rests.
  let view: View = { kind: "plan" }, layout: Layout = "none", yaw = 0.5, look = 0, aspect = 1;
  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), fromP = new THREE.Vector3(), fromT = new THREE.Vector3(), toP = new THREE.Vector3(), toT = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tan = Math.tan((FOV * Math.PI) / 360);
  let move = 1, moveFor = 1, lift = 0;
  function rest() {
    if (view.kind === "plan") { const d = Math.min(125, Math.max(66, 37 / (tan * Math.min(aspect, 1.9)))) * (auto && aspect > 1.25 ? 1.42 : 1); toT.set(0, 0.5, 0); toP.set(Math.sin(yaw) * d * 0.64, d * 0.77, Math.cos(yaw) * d * 0.64); return; }
    const sp = view.kind === "space" ? view.space : forms.get(view.id)?.space ?? "gallery", f = front[sp].clone().applyAxisAngle(up, look);
    if (view.kind === "space") { const d = Math.min(19, Math.max(16, (10.1 / (tan * aspect)) * 0.84)), pan = Math.max(0, 9.4 - d * tan * aspect) / 0.75, across = new THREE.Vector3().crossVectors(up, front[sp]).normalize(), g = front[sp].clone().applyAxisAngle(up, look * (pan ? 0.25 : 1));
      toT.copy(rooms[sp].position).add(new THREE.Vector3(0, 2.75, 0)).addScaledVector(front[sp], -1.6).addScaledVector(across, look * pan); toP.copy(toT).addScaledVector(g, d).add(new THREE.Vector3(0, 2.2, 0)); return; }
    const x = forms.get(view.id)!, h = x.h, d = layout === "bottom" ? Math.max(8.5, h * 4.4) : Math.max(6.4, h * 2.9) * (aspect < 0.9 ? 1.3 : 1), side = new THREE.Vector3().crossVectors(up, f).normalize();
    toT.copy(x.top).add(new THREE.Vector3(0, h * 0.5, 0)); toP.copy(toT).addScaledVector(f, d).add(new THREE.Vector3(0, h * 0.3 + d * 0.2, 0));
    if (layout === "side") { toT.addScaledVector(side, -d * 0.14); toP.addScaledVector(side, -d * 0.14); }
    if (layout === "bottom") { toT.y -= d * 0.15; toP.y -= d * 0.15; }
  }
  function travel(instant: boolean) {
    rest(); fromP.copy(pos); fromT.copy(tgt); const far = fromP.distanceTo(toP);
    if (instant || still || far < 0.01) { move = 1; pos.copy(toP); tgt.copy(toT); } else { move = 0; moveFor = Math.min(2.1, 0.9 + far * 0.022); lift = Math.min(7, far * 0.14); }
    wake();
  }

  const proj = new THREE.Vector3();
  function place() {
    const w = canvas.clientWidth, h = canvas.clientHeight, here = view.kind === "plan" ? null : view.kind === "space" ? view.space : undefined;
    for (const [key, el] of labels) {
      const a = anchors.get(key), on = !!a && move > 0.55 && (view.kind === "plan" ? a.space === null : a.space === here);
      if (!a || !on) { el.style.visibility = "hidden"; continue; }
      proj.copy(a.at).project(camera);
      if (proj.z > 1 || Math.abs(proj.x) > 1.15 || Math.abs(proj.y) > 1.15) { el.style.visibility = "hidden"; continue; }
      el.style.visibility = "visible"; el.style.opacity = String(Math.min(1, (move - 0.55) / 0.3)); el.style.transform = `translate3d(${((proj.x + 1) / 2) * w}px, ${((1 - proj.y) / 2) * h}px, 0) translate(-50%, -100%)`;
    }
  }
  function draw() { camera.position.copy(pos); camera.lookAt(tgt); renderer.render(scene, camera); place(); }

  let raf = 0, last = 0, clock = 0, vel = 0, seen = true, gone = false;
  const busy = () => move < 1 || Math.abs(vel) > 0.0004 || !still;
  function frame(now: number) {
    raf = 0; if (gone) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; clock += dt;
    if (move < 1) { move = Math.min(1, move + dt / moveFor); const k = ease(move); pos.lerpVectors(fromP, toP, k); pos.y += Math.sin(k * Math.PI) * lift; tgt.lerpVectors(fromT, toT, k); }
    else if (auto && view.kind === "plan" && !drag) { yaw += dt * 0.045; rest(); pos.copy(toP); tgt.copy(toT); }
    if (view.kind === "exhibit" && !drag) { const x = forms.get(view.id); if (x) { x.spin.rotation.y += vel; vel *= 0.93; if (!still && Math.abs(vel) < 0.0005 && move === 1) x.spin.rotation.y += dt * 0.16; } }
    if (!still) for (const x of forms.values()) x.form.tick?.(clock);
    draw();
    if (seen && !document.hidden && busy()) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(frame); } }

  // Pointer: drag to look around (or to turn an exhibit), tap to choose.
  let drag: { x: number; id: number; moved: number } | null = null;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function keyAt(e: PointerEvent) {
    const b = canvas.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    for (const hit of ray.intersectObjects(Object.values(rooms), true)) { let o: THREE.Object3D | null = hit.object, room = ""; while (o) { const k = o.userData.key as string | undefined; if (k?.startsWith("space:")) room = k; else if (k) { const inside = view.kind !== "plan" && `space:${view.kind === "space" ? view.space : forms.get(view.id)?.space}` === (o.parent?.userData.key ?? ""); if (inside) return k; } o = o.parent; } if (room) return room; }
    return "";
  }
  const down = (e: PointerEvent) => { drag = { x: e.clientX, id: e.pointerId, moved: 0 }; canvas.setPointerCapture(e.pointerId); vel = 0; };
  const drift = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) { if (e.pointerType === "mouse") canvas.style.cursor = keyAt(e) ? "pointer" : "grab"; return; }
    const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); if (drag.moved < 4) return;
    if (view.kind === "plan") { yaw -= dx * 0.005; rest(); pos.copy(toP); tgt.copy(toT); move = 1; }
    else if (view.kind === "space") { look = Math.max(-0.75, Math.min(0.75, look - dx * 0.004)); rest(); pos.copy(toP); tgt.copy(toT); move = 1; }
    else { const x = forms.get(view.id); if (x) { x.spin.rotation.y += dx * 0.011; vel = dx * 0.011; } }
    wake(); if (still) draw();
  };
  const lift_ = (e: PointerEvent) => { const d = drag; drag = null; if (d && d.moved < 5) { const k = keyAt(e); if (k) onPick(k); } wake(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", drift); canvas.addEventListener("pointerup", lift_); canvas.addEventListener("pointercancel", () => { drag = null; });

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; if (auto && aspect > 1.25) camera.setViewOffset(w, h, -w * 0.15, h * 0.04, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); rest(); if (move === 1) { pos.copy(toP); tgt.copy(toT); } draw(); wake(); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(canvas);
  const vis = () => { if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", vis);
  rest(); pos.copy(toP); tgt.copy(toT); size();

  return {
    go(next: View, instant = false) { if (next.kind === "exhibit" && !forms.has(next.id)) return; const same = JSON.stringify(next) === JSON.stringify(view); if (!same && next.kind !== "exhibit") look = 0; if (!same && next.kind === "exhibit" && view.kind !== "exhibit") look = 0; view = next; vel = 0; travel(instant); if (still) draw(); },
    layout(next: Layout) { if (next === layout) return; layout = next; if (view.kind === "exhibit") travel(false); },
    tint(id: string, c: string) { forms.get(id)?.form.tint?.(c); wake(); if (still) draw(); },
    power(id: string, on: boolean) { forms.get(id)?.form.power?.(on); wake(); if (still) draw(); },
    turn(by: number) { if (view.kind === "plan") yaw += by; else if (view.kind === "space") look = Math.max(-0.75, Math.min(0.75, look + by)); else { const x = forms.get(view.id); if (x) x.spin.rotation.y += by; } if (view.kind !== "exhibit") travel(false); wake(); if (still) draw(); },
    dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", drift); canvas.removeEventListener("pointerup", lift_); clear(scene); free(); renderer.dispose(); },
  };
}
export type World = ReturnType<typeof createWorld>;
