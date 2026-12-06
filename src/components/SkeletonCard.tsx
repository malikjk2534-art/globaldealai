export default function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-navy-900/10">
      <div className="h-44 w-full animate-pulse bg-navy-100/80" />
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="h-3 w-20 animate-pulse rounded bg-navy-100/80" />
        <div className="h-4 w-full animate-pulse rounded bg-navy-100/80" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-navy-100/80" />
        <div className="mt-1 h-3 w-24 animate-pulse rounded bg-navy-100/80" />
        <div className="mt-2 h-7 w-32 animate-pulse rounded bg-navy-100/80" />
        <div className="mt-3 h-10 w-full animate-pulse rounded-xl bg-navy-100/80" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
