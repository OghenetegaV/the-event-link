"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap band">
      <h1 className="title">This page didn&apos;t load</h1>
      <p className="mt-4 text-lg text-slate">Something went wrong on our side. Trying again often fixes it.</p>
      <button type="button" onClick={() => retry()} className="button mt-8 bg-navy text-white">Try again</button>
    </div>
  );
}
