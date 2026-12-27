"use client";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type Clip = { name: string; alt: string };

/**
 * A project shown as two screen recordings: a scroll through the site, and its best moment on a phone.
 * Each clip is /public/recordings/<name>.mp4, with <name>.jpg as the still. The videos load when they're nearly
 * on screen and play while they're visible. People who prefer less motion see the stills until they press play.
 */
export function ProjectRecording({ screen, phone }: { screen: Clip; phone: Clip }) {
  const box = useRef<HTMLDivElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  // Browsers can refuse to play, for example in a phone's battery saver. The stills stay up if they do.
  const start = useCallback(() => box.current?.querySelectorAll("video").forEach((v) => v.play().then(() => setPlaying(true)).catch(() => {})), []);
  const stop = useCallback(() => { box.current?.querySelectorAll("video").forEach((v) => v.pause()); setPlaying(false); }, []);

  useEffect(() => {
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); else if (!stopped.current) start(); }, { threshold: 0.25 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [start, stop]);

  const video = ({ name, alt }: Clip, className: string) => (
    <video aria-label={alt} muted loop playsInline preload="none" disablePictureInPicture poster={`/recordings/${name}.jpg`} src={`/recordings/${name}.mp4`} className={className} />
  );
  return (
    <div ref={box} className="relative w-full pr-[12%] pb-[6%]">
      {video(screen, "aspect-8/5 w-full rounded-lg bg-white object-cover shadow-xl")}
      {video(phone, "absolute right-0 bottom-0 aspect-[390/800] w-[24%] rounded-[12%/6%] border-4 border-navy bg-navy object-cover shadow-xl")}
      <button type="button" onClick={() => { stopped.current = playing; if (playing) stop(); else start(); }} aria-label={playing ? "Pause the recordings" : "Play the recordings"} className="absolute bottom-2 left-2 grid size-11 place-items-center rounded-full bg-navy text-white shadow-lg hover:bg-teal hover:text-navy">
        {playing ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
