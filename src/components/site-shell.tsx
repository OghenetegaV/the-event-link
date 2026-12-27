import { Footer } from "./footer";
import { Header } from "./header";

/** The Event Link's own header and footer. Concept projects don't use it: each has its own identity. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="button sr-only bg-navy text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30">
        Skip to content
      </a>
      <Header />
      <main id="main" className="grow">{children}</main>
      <Footer />
    </>
  );
}
