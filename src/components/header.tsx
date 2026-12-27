"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/lib/site";
import { Logo } from "./logo";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap flex min-h-18 flex-wrap items-center justify-between gap-x-6 py-2">
        <Link href="/" onClick={close}><Logo /></Link>
        <button
          type="button"
          className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold xl:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          {open ? "Close" : "Menu"}
        </button>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} max-h-[calc(100dvh-5rem)] w-full flex-col overflow-y-auto py-3 xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-7 xl:overflow-visible xl:py-0`}
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              aria-current={path === item.href ? "page" : undefined}
              className="flex min-h-11 items-center font-medium underline-offset-8 hover:underline aria-[current=page]:text-teal-ink aria-[current=page]:underline"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/contact" onClick={close} className="button mt-2 bg-navy text-white hover:bg-teal hover:text-navy xl:mt-0">
            Let&apos;s Talk
          </Link>
        </nav>
      </div>
    </header>
  );
}
