import { Footer, Header, Urgent } from "@/nexus/shell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <><Urgent /><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /></>;
}
