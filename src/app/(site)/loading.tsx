export default function Loading() {
  return (
    <div role="status" className="wrap band">
      <span className="sr-only">Loading</span>
      <div className="h-12 max-w-xl animate-pulse rounded-lg bg-line" />
      <div className="mt-5 h-6 max-w-md animate-pulse rounded-lg bg-line" />
    </div>
  );
}
