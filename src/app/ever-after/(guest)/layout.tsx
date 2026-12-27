import { Footer, GuestHeader } from "@/ever-after/shell";

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GuestHeader />
      <main id="main" tabIndex={-1} className="flex-1">{children}</main>
      <Footer guest />
    </>
  );
}
