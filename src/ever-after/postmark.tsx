export function Postmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 100" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="28" />
      <defs><path id="pm-arc" d="M50 50m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0" /></defs>
      <text fill="currentColor" stroke="none" fontSize="10.5" fontWeight="600"><textPath href="#pm-arc" textLength="198">Cape Town · South Africa ·</textPath></text>
      <text x="50" y="47" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12" fontWeight="700">6 NOV</text>
      <text x="50" y="61" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12" fontWeight="700">2027</text>
      {[26, 42, 58, 74].map((y) => <path key={y} d={`M92 ${y}q10-7 20 0t20 0 20 0 18-2`} />)}
    </svg>
  );
}
