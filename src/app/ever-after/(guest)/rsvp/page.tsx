import type { Metadata } from "next";
import Link from "next/link";
import { FindInvitation } from "@/ever-after/find-invitation";

export const metadata: Metadata = { title: "Your invitation", alternates: { canonical: "/ever-after/rsvp" } };

export default function Rsvp() {
  return (
    <div className="page py-12 sm:py-20">
      <h1 className="h1">Find your invitation</h1>
      <p className="mt-5 mb-14 max-w-xl text-lg">Your own link opens it straight away. If you don&apos;t have it to hand, use either of these.</p>
      <FindInvitation />
      <p className="mt-14 border-t border-rule pt-6">Just looking round this demo? <Link href="/ever-after/i/THR2V8NCPK?envelope" className="link">Open a sample invitation</Link></p>
    </div>
  );
}
