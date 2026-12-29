import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The twelve exhibits, drawn from simple shapes so nothing has to be downloaded.
 * Each one stands on the floor at its own origin and fits inside a box about 2.6 wide and 2.8 tall.
 * A real exhibition would load each maker's own model here. The portal already accepts them.
 */
export type Form = { group: THREE.Group; height: number; tint?: (colour: string) => void; power?: (on: boolean) => void; tick?: (t: number) => void };

const std = (colour: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7, ...o });
const gloss = (colour: string, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.7, ...o });
function add(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
/** The same "random" numbers every time, so an object never changes between visits. */
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

function mycel(): Form {
  const group = new THREE.Group(), m = std("#efe4cf", { roughness: 1 }), r = rng(7);
  for (const [w, h, d, y, turn] of [[1.7, 0.62, 1.25, 0, 0.1], [1.35, 0.55, 1.05, 0.62, -0.35], [0.95, 0.5, 0.8, 1.17, 0.5]]) {
    const g = new THREE.BoxGeometry(w, h, d, 14, 6, 12), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 5.1 + y * 9) * Math.cos(v.z * 4.3) * 0.035 + Math.sin(v.y * 11 + v.x * 3) * 0.02; const round = 1 - 0.1 * Math.pow(Math.abs(v.x / (w / 2)), 4) * Math.pow(Math.abs(v.z / (d / 2)), 4); v.multiplyScalar(round).addScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
    const b = add(group, g, m, (r() - 0.5) * 0.12, y + h / 2, (r() - 0.5) * 0.12); b.rotation.y = turn;
  }
  return { group, height: 1.7 };
}

function loop(): Form {
  const group = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: "#4fb8a8", roughness: 0.12, transparent: true, opacity: 0.78, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }), fleck = std("#f6f4ef", { roughness: 0.4 }), r = rng(21);
  for (let i = 0; i < 6; i++) {
    const a = (i - 2.5) * 0.36, tile = new THREE.Group(); tile.position.set(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5 - 1.2); tile.rotation.y = a; group.add(tile);
    add(tile, new THREE.BoxGeometry(0.46, 1.5 + (i % 2) * 0.28, 0.07), m, 0, 0.75 + (i % 2) * 0.14, 0);
    for (let k = 0; k < 7; k++) add(tile, new THREE.SphereGeometry(0.012 + r() * 0.014, 6, 6), fleck, (r() - 0.5) * 0.36, 0.15 + r() * 1.3, 0).castShadow = false;
  }
  return { group, height: 1.8, tint: (c) => m.color.set(c) };
}

function kelp(): Form {
  const group = new THREE.Group(), yarn = std("#4c8a6b", { roughness: 0.95 }), core = std("#dccaa4", { roughness: 0.9 });
  const cone = (x: number, z: number, s: number, tone: string) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); group.add(g);
    add(g, new THREE.CylinderGeometry(0.1, 0.34, 1.5, 24), core, 0, 0.75, 0);
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 520; i++) { const t = i / 520, y = 0.12 + t * 1.05, rad = 0.36 - t * 0.17 + Math.sin(t * 9) * 0.012, a = t * Math.PI * 2 * 22; pts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad)); }
    const m = yarn.clone(); m.color.set(tone); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.026, 6), m);
  };
  cone(-0.55, 0.1, 1.1, "#4c8a6b"); cone(0.5, -0.25, 0.85, "#7fae8a"); cone(0.25, 0.6, 0.62, "#2f6652");
  return { group, height: 1.7 };
}

function airbrick(): Form {
  const group = new THREE.Group(), m = std("#c9683f", { roughness: 0.92 });
  const s = new THREE.Shape(); s.moveTo(-0.8, 0); s.lineTo(0.8, 0); s.lineTo(0.8, 0.52); s.lineTo(-0.8, 0.52); s.closePath();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const h = new THREE.Path(), r = 0.085 + j * 0.02; h.absarc(-0.6 + i * 0.4, 0.15 + j * 0.23, r, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -0.36);
  for (const [x, y, z, turn] of [[-0.42, 0, 0, 0], [0.42 + 0.84, 0, 0, 0], [0.42, 0.55, 0, 0.0], [0.1, 1.1, 0.05, 0.5]] as const) { const b = add(group, g, m, x - 0.42, y, z); b.rotation.y = turn; }
  group.scale.setScalar(0.92);
  return { group, height: 1.6 };
}

function tide(): Form {
  const group = new THREE.Group(), body = gloss("#ff4b1f"), metal = std("#d8d5cd", { metalness: 0.9, roughness: 0.3 });
  const glow = new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: "#ffb347", emissiveIntensity: 0, roughness: 0.4 });
  add(group, new THREE.CylinderGeometry(0.42, 0.46, 0.09, 48), body, 0, 0.045, 0);
  add(group, new THREE.CylinderGeometry(0.028, 0.028, 1.35, 16), metal, 0, 0.75, 0);
  const pts = [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((t) => new THREE.Vector2(0.12 + Math.sin(t * Math.PI * 0.5) * 0.6, 0.62 - t * 0.62 * t));
  const shadeM = body.clone(); shadeM.side = THREE.DoubleSide;
  const shade = add(group, new THREE.LatheGeometry(pts, 64), shadeM, 0, 1.38, 0);
  add(group, new THREE.SphereGeometry(0.13, 24, 16), metal, 0, 2.02, 0);
  add(group, new THREE.SphereGeometry(0.2, 24, 16), glow, 0, 1.52, 0).castShadow = false;
  const lamp = new THREE.PointLight("#ffb866", 0, 6, 1.6); lamp.position.set(0, 1.45, 0); group.add(lamp);
  const cut = add(group, new THREE.TorusGeometry(0.44, 0.012, 8, 48), metal, 0, 0.095, 0); cut.rotation.x = Math.PI / 2; cut.castShadow = false;
  return { group, height: 2.2, tint: (c) => { body.color.set(c); shadeM.color.set(c); shade.material = shadeM; }, power: (on) => { glow.emissiveIntensity = on ? 2.6 : 0; lamp.intensity = on ? 9 : 0; } };
}

function fold(): Form {
  const group = new THREE.Group(), m = gloss("#ff4b1f", { metalness: 0.35, roughness: 0.4 }), t = 0.035;
  const plate = (pts: [number, number][], depth: number) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }); return g; };
  // Two sides, cut as one outline each: front leg, seat rail, back leg and the back post.
  const side = plate([[-0.5, 0], [-0.4, 0], [-0.34, 0.82], [0.42, 0.9], [0.5, 0], [0.6, 0], [0.5, 1.02], [0.7, 1.95], [0.6, 1.97], [0.4, 1.0], [-0.46, 0.92]], t);
  for (const z of [-0.5, 0.5 - t]) add(group, side, m, 0, 0, z);
  const seat = add(group, new THREE.BoxGeometry(0.98, t, 1.0), m, -0.02, 0.93, 0); seat.rotation.z = 0.1;
  const back = add(group, new THREE.BoxGeometry(t, 0.72, 1.0), m, 0.6, 1.58, 0); back.rotation.z = -0.21;
  group.rotation.y = -0.6; group.scale.setScalar(1.05);
  return { group, height: 2.1, tint: (c) => m.color.set(c) };
}

function stack(): Form {
  const group = new THREE.Group(), cork = std("#b98d5e", { roughness: 1 }), paint = gloss("#cfe82e", { roughness: 0.45 }), steel = std("#2b2d33", { roughness: 0.5, metalness: 0.4 });
  add(group, new THREE.CylinderGeometry(0.62, 0.62, 0.42, 48), cork, 0, 0.21, 0);
  add(group, new THREE.CylinderGeometry(0.62, 0.42, 0.5, 48), paint, 0, 0.67, 0);
  add(group, new THREE.CylinderGeometry(0.42, 0.62, 0.36, 48), cork, 0, 1.1, 0);
  add(group, new THREE.CylinderGeometry(0.62, 0.62, 0.12, 48), paint, 0, 1.34, 0);
  for (const y of [0.42, 0.92, 1.28]) { const ring = add(group, new THREE.TorusGeometry(y === 0.92 ? 0.42 : 0.62, 0.014, 8, 64), steel, 0, y, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false; }
  const loose = add(group, new THREE.CylinderGeometry(0.62, 0.42, 0.5, 48), paint, 1.25, 0.25, 0.35); loose.rotation.x = Math.PI;
  group.position.x = -0.45;
  const wrap = new THREE.Group(); wrap.add(group);
  return { group: wrap, height: 1.5, tint: (c) => paint.color.set(c) };
}

function orbit(): Form {
  const group = new THREE.Group(), shell = gloss("#ece7dc", { roughness: 0.22, clearcoat: 1 }), dark = std("#1d1f24", { roughness: 0.6 }), brass = std("#c9a45a", { metalness: 1, roughness: 0.28 });
  const ball = new THREE.Group(); ball.position.y = 1.0; ball.rotation.z = 0.32; group.add(ball);
  add(ball, new THREE.SphereGeometry(0.78, 64, 48), shell);
  const ring = add(ball, new THREE.TorusGeometry(0.79, 0.045, 16, 96), brass); ring.rotation.x = Math.PI / 2;
  const grille = add(ball, new THREE.SphereGeometry(0.786, 48, 16, 0, Math.PI * 2, 0, 0.56), dark); grille.rotation.x = 1.15; grille.castShadow = false;
  const rim = add(ball, new THREE.TorusGeometry(0.418, 0.014, 8, 64), brass, 0, Math.cos(1.15) * 0.666, Math.sin(1.15) * 0.666); rim.rotation.x = 1.15 - Math.PI / 2; rim.castShadow = false;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; add(group, new THREE.CylinderGeometry(0.05, 0.08, 0.3, 16), brass, Math.cos(a) * 0.42, 0.15, Math.sin(a) * 0.42); }
  add(group, new THREE.CylinderGeometry(0.5, 0.5, 0.04, 48), dark, 0, 0.3, 0);
  return { group, height: 1.9, tint: (c) => shell.color.set(c) };
}

function weather(): Form {
  const group = new THREE.Group(), wire = std("#2b2d33", { metalness: 0.6, roughness: 0.4 }), tones = ["#2b44ff", "#ff4b1f", "#cfe82e", "#f6f4ef", "#ff8fb5"];
  add(group, new THREE.CylinderGeometry(0.5, 0.56, 0.06, 40), wire, 0, 0.03, 0);
  add(group, new THREE.CylinderGeometry(0.022, 0.022, 2.9, 12), wire, 0, 1.45, 0);
  const arms: THREE.Group[] = [];
  [[2.75, 1.25, 0.34], [2.25, 0.95, 0.27], [1.75, 0.7, 0.22]].forEach(([y, len, r], k) => {
    const arm = new THREE.Group(); arm.position.y = y; arm.rotation.y = k * 1.1; group.add(arm); arms.push(arm);
    const rod = add(arm, new THREE.CylinderGeometry(0.01, 0.01, len * 2, 8), wire); rod.rotation.z = Math.PI / 2;
    [-1, 0, 1].forEach((sgn, j) => { if (!sgn && k) return; const drop = 0.25 + ((k + j) % 3) * 0.13; add(arm, new THREE.CylinderGeometry(0.005, 0.005, drop, 6), wire, sgn * len, -drop / 2, 0); const disc = add(arm, new THREE.CylinderGeometry(r, r, 0.012, 40), gloss(tones[(k * 2 + j + 1) % 5], { side: THREE.DoubleSide }), sgn * len, -drop - r, 0); disc.rotation.x = Math.PI / 2; disc.rotation.z = (k + j) * 0.7; disc.userData.spin = 0.4 + j * 0.2; });
  });
  return { group, height: 2.9, tick: (t) => arms.forEach((a, k) => { a.rotation.y = k * 1.1 + Math.sin(t * (0.21 + k * 0.07) + k) * 1.4 + t * 0.05 * (k % 2 ? -1 : 1); a.children.forEach((c) => { if (c.userData.spin) c.rotation.y = Math.sin(t * c.userData.spin + k) * 0.9; }); }) };
}

function hands(): Form {
  const group = new THREE.Group(), n = 420, r = rng(3), brass = std("#e0bb62", { metalness: 0.55, roughness: 0.4 });
  const g = new THREE.CylinderGeometry(0.009, 0.009, 1, 5); g.translate(0, 0.5, 0);
  const rods = new THREE.InstancedMesh(g, brass, n); rods.castShadow = true; group.add(rods);
  const at: [number, number, number, number][] = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), tip = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.35; at.push([Math.cos(a) * d, Math.sin(a) * d, 0.7 + (1 - d / 1.35) * 0.55 + r() * 0.35, r() * 6]); rods.setColorAt(i, tip.set(r() > 0.88 ? ["#ff4b1f", "#2b44ff", "#ffffff"][i % 3] : "#e0bb62")); }
  add(group, new THREE.CylinderGeometry(1.5, 1.5, 0.05, 64), std("#2b2d33", { roughness: 0.8 }), 0, 0.025, 0);
  const tick = (t: number) => { for (let i = 0; i < n; i++) { const [x, z, h, ph] = at[i], w = Math.sin(t * 0.9 + x * 1.7 + z * 1.1) * 0.075 + Math.sin(t * 1.7 + ph) * 0.02; e.set(w * 0.8, 0, w); q.setFromEuler(e); m.compose(p.set(x, 0.05, z), q, s.set(1, h, 1)); rods.setMatrixAt(i, m); } rods.instanceMatrix.needsUpdate = true; };
  tick(0);
  return { group, height: 1.6, tick };
}

function echo(): Form {
  const group = new THREE.Group(), from = new THREE.Color("#ff4b1f"), mid = new THREE.Color("#ff8fb5"), to = new THREE.Color("#2b44ff"), mats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6, c = t < 0.5 ? from.clone().lerp(mid, t * 2) : mid.clone().lerp(to, (t - 0.5) * 2), m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.08, roughness: 0.45 }); mats.push(m);
    const rad = 1.05 + Math.sin(t * Math.PI) * 0.3, arch = add(group, new THREE.TorusGeometry(rad, 0.055, 14, 72, Math.PI), m, 0, 0, (i - 3) * 0.42);
    arch.rotation.y = (i - 3) * 0.05;
    for (const sx of [-1, 1]) add(group, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 20), m, sx * rad, 0.015, (i - 3) * 0.42);
  }
  group.rotation.y = 0.75;
  return { group, height: 1.5, tick: (t) => mats.forEach((m, i) => { m.emissiveIntensity = 0.08 + Math.max(0, Math.sin(t * 1.3 - i * 0.7)) * 0.55; }) };
}

function moon(): Form {
  const group = new THREE.Group(), paper = new THREE.MeshStandardMaterial({ color: "#f4efe2", emissive: "#ffd9a0", emissiveIntensity: 0.12, roughness: 0.95, flatShading: true });
  const g = new THREE.IcosahedronGeometry(1.05, 2), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + Math.sin(v.x * 9) * Math.sin(v.y * 9) * Math.sin(v.z * 9) * 0.05; p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals();
  const ball = add(group, g, paper, 0, 1.35, 0);
  const stand = std("#2b2d33", { roughness: 0.5 });
  const ring = add(group, new THREE.TorusGeometry(0.5, 0.03, 10, 48), stand, 0, 0.42, 0); ring.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, leg = add(group, new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), stand, Math.cos(a) * 0.56, 0.21, Math.sin(a) * 0.56); leg.rotation.z = Math.cos(a) * 0.28; leg.rotation.x = -Math.sin(a) * 0.28; }
  const lamp = new THREE.PointLight("#ffd29a", 0, 9, 1.4); lamp.position.set(0, 1.35, 0); group.add(lamp);
  return { group, height: 2.4, power: (on) => { paper.emissiveIntensity = on ? 1.15 : 0.12; lamp.intensity = on ? 14 : 0; }, tick: (t) => { ball.rotation.y = t * 0.05; } };
}

const makers = { mycel, loop, kelp, airbrick, tide, fold, stack, orbit, weather, hands, echo, moon };
export type FormId = keyof typeof makers;
export const hasForm = (id: string): id is FormId => id in makers;
export const buildForm = (id: FormId): Form => makers[id]();

/** Soft daylight from every side, the same in the gallery and in the single-object viewer. */
export function daylight(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env; scene.environmentIntensity = 0.55; pmrem.dispose();
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  return () => env.dispose();
}
/** Frees everything a scene made, so leaving the page gives the memory back. */
export function clear(scene: THREE.Object3D) {
  scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.geometry) return; m.geometry.dispose(); for (const mat of Array.isArray(m.material) ? m.material : [m.material]) { for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose(); mat.dispose(); } });
}
