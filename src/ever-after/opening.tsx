import { planner } from "./model";

/** Shown while a personal page loads. Without JavaScript it stays, so it says what to do instead. */
export function Opening() {
  return (
    <div className="page py-16 sm:py-24">
      <p role="status" className="opening">Opening your invitation</p>
      <noscript>
        <style>{".opening{display:none}"}</style>
        <h1 className="h1">Amara <span className="amp">&amp;</span> Daniel</h1>
        <p className="mt-5 text-lg">Saturday 6 November 2027, 15:30, Constantia, Cape Town</p>
        <p className="mt-5 max-w-xl">Your personal invitation needs JavaScript, which is switched off in this browser. Turn it on and reload, or call or text {planner.name} on {planner.phone}. She can read you your details and take your reply.</p>
      </noscript>
    </div>
  );
}
