import * as THREE from "three";
import { buildForm, clear, daylight, type FormId } from "./forms";

/** One exhibit on a turntable. Drag to turn it; it drifts round by itself unless the visitor has asked for less motion. */
export function createViewer({ canvas, id, still }: { canvas: HTMLCanvasElement; id: FormId; still: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60), free = daylight(renderer, scene), form = buildForm(id), spin = new THREE.Group();
  spin.add(form.group); scene.add(spin);
  scene.add(new THREE.HemisphereLight("#ffffff", "#d8d2c4", 0.7));
  const sun = new THREE.DirectionalLight("#fff6e8", 2.2); sun.position.set(-3.5, 7, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 20 }); sun.shadow.radius = 7; sun.shadow.bias = -0.0005; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mid = form.height / 2, far = Math.max(6.4, form.height * 3.05);
  camera.position.set(0, mid + far * 0.2, far); camera.lookAt(0, mid * 0.96, 0);
  spin.rotation.y = -0.5;

  let raf = 0, last = 0, t = 0, vel = 0, drag: { x: number; id: number } | null = null, seen = true, gone = false; const idle = !still;
  const draw = () => renderer.render(scene, camera);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.9 ? 36 : 30; camera.updateProjectionMatrix(); draw(); };
  const loop = (now: number) => {
    raf = 0; if (gone) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    if (!drag) { spin.rotation.y += vel; vel *= 0.93; if (idle && Math.abs(vel) < 0.0005) spin.rotation.y += dt * 0.22; }
    if (!still) form.tick?.(t);
    draw(); if (seen && !document.hidden && (!still || Math.abs(vel) > 0.0005)) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(loop); } };
  const down = (e: PointerEvent) => { drag = { x: e.clientX, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); vel = 0; };
  const move = (e: PointerEvent) => { if (!drag || drag.id !== e.pointerId) return; const d = (e.clientX - drag.x) * 0.011; spin.rotation.y += d; vel = d; drag.x = e.clientX; wake(); };
  const up = () => { drag = null; wake(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(canvas);
  const vis = () => { if (!document.hidden) wake(); }; document.addEventListener("visibilitychange", vis);
  size(); wake();
  return {
    tint: (c: string) => { form.tint?.(c); wake(); if (still) draw(); },
    power: (on: boolean) => { form.power?.(on); wake(); if (still) draw(); },
    turn: (by: number) => { spin.rotation.y += by; wake(); if (still) draw(); },
    dispose: () => { gone = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); clear(scene); free(); renderer.dispose(); },
  };
}
