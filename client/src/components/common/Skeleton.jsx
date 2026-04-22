export function SkeletonCard() {
  return (
    <div className="glass-card-solid p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="skeleton-shimmer h-4 w-24" />
        <div className="skeleton-shimmer h-8 w-8 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-8 w-20" />
      <div className="skeleton-shimmer h-3 w-32" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="glass-card-solid p-6 space-y-4">
      <div className="skeleton-shimmer h-5 w-32" />
      <div className="skeleton-shimmer h-48 w-full rounded-xl" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-3">
      <div className="skeleton-shimmer h-4 w-20" />
      <div className="skeleton-shimmer h-4 w-32 flex-1" />
      <div className="skeleton-shimmer h-4 w-16" />
      <div className="skeleton-shimmer h-6 w-20 rounded-full" />
      <div className="skeleton-shimmer h-4 w-12" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="glass-card-solid overflow-hidden">
      <div className="px-6 py-4 border-b border-surface-200/50 dark:border-surface-700/50">
        <div className="skeleton-shimmer h-5 w-40" />
      </div>
      <div className="divide-y divide-surface-200/50 dark:divide-surface-700/50">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    </div>
  );
}
