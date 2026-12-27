import Link from "next/link";
import { PageTop } from "@/nexus/ui";
export default function NotFound() {
  return <><PageTop title="That page isn't here"><p>The link may be old or mistyped. If you were looking for a session, it may have a new name.</p></PageTop><div className="page flex flex-wrap gap-3 pb-28"><Link href="/nexus/programme" className="btn">See the programme</Link><Link href="/nexus/me" className="btn quiet">My summit</Link></div></>;
}
