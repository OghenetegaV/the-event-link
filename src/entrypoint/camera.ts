"use client";
import { useEffect, useRef, useState } from "react";

type Detector = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };
export type CameraState = "off" | "starting" | "on" | "refused" | "missing";

/** Opens the camera on a video element and reports each QR code it sees. Returns how to stop. */
function watch(el: HTMLVideoElement, onText: (text: string) => void, tell: (s: CameraState) => void) {
  let stream: MediaStream | undefined, stopped = false, timer = 0, last = "", lastAt = 0;
  const stop = () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); el.srcObject = null; };
  (async () => {
    if (!navigator.mediaDevices?.getUserMedia) return tell("missing");
    tell("starting");
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false }); }
    catch (e) { return tell((e as DOMException).name === "NotFoundError" ? "missing" : "refused"); }
    if (stopped) return stop();
    el.srcObject = stream;
    await el.play().catch(() => {});
    tell("on");
    // Uses the browser's own reader where there is one, and a small library where there isn't.
    const Native = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const native = Native ? new Native({ formats: ["qr_code"] }) : null;
    const jsqr = native ? null : (await import("jsqr")).default;
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const look = async () => {
      if (stopped) return;
      let text = "";
      try {
        if (el.readyState >= 2 && el.videoWidth) {
          if (native) text = (await native.detect(el))[0]?.rawValue ?? "";
          else if (jsqr) { const k = Math.min(1, 640 / el.videoWidth); canvas.width = el.videoWidth * k; canvas.height = el.videoHeight * k; ctx.drawImage(el, 0, 0, canvas.width, canvas.height); text = jsqr(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)?.data ?? ""; }
        }
      } catch {}
      // The same pass held in view isn't read again and again.
      if (text && (text !== last || Date.now() - lastAt > 4000)) { last = text; lastAt = Date.now(); onText(text); }
      timer = window.setTimeout(look, 180);
    };
    look();
  })();
  return stop;
}

/** Reads QR codes from the device's camera while `wanted` is true. */
export function useScanner(video: React.RefObject<HTMLVideoElement | null>, wanted: boolean, onRead: (text: string) => void) {
  const [state, setState] = useState<CameraState>("off");
  const handler = useRef(onRead);
  useEffect(() => { handler.current = onRead; });
  useEffect(() => {
    if (!wanted || !video.current) return;
    const stop = watch(video.current, (t) => handler.current(t), setState);
    return () => { stop(); setState("off"); };
  }, [wanted, video]);
  return wanted ? state : "off";
}
