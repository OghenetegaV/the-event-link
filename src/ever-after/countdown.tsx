"use client";
import { useSyncExternalStore } from "react";
import { weddingDate } from "./model";

const tick = (l: () => void) => { const t = setInterval(l, 30_000); return () => clearInterval(t); };
const minute = () => Math.floor(Date.now() / 60_000);

/** Counts down, then changes its tune on the day and afterwards. */
export function Countdown() {
  const now = useSyncExternalStore(tick, minute, () => 0);
  if (!now) return <span className="invisible">Counting</span>;
  const left = Math.floor(Date.parse(weddingDate) / 60_000) - now;
  if (left < -60 * 9) return <>Thank you for being there</>;
  if (left <= 0) return <>It&apos;s happening right now</>;
  const days = Math.floor(left / 1440), hours = Math.floor((left % 1440) / 60), minutes = left % 60;
  const s = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  return <time dateTime={weddingDate}>{days > 1 ? `${days} days to go` : days === 1 ? `Tomorrow, in ${s(24 + hours, "hour")}` : hours ? `${s(hours, "hour")} and ${s(minutes, "minute")} to go` : `${s(minutes, "minute")} to go`}</time>;
}
