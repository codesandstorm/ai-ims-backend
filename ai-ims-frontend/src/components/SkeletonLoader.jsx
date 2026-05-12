export default function SkeletonLoader({ type = 'card', count = 1 }) {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className="glass-card p-5 animate-pulse">
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="h-3 w-24 bg-white/[0.06] rounded" />
                <div className="h-8 w-20 bg-white/[0.06] rounded" />
                <div className="h-3 w-32 bg-white/[0.06] rounded" />
              </div>
              <div className="w-11 h-11 bg-white/[0.06] rounded-xl" />
            </div>
          </div>
        );
      case 'table':
        return (
          <div className="glass-card overflow-hidden animate-pulse">
            <div className="p-4 border-b border-white/[0.06]">
              <div className="h-10 w-64 bg-white/[0.06] rounded-xl" />
            </div>
            <div className="divide-y divide-white/[0.04]">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-9 h-9 bg-white/[0.06] rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-40 bg-white/[0.06] rounded" />
                    <div className="h-2.5 w-24 bg-white/[0.04] rounded" />
                  </div>
                  <div className="h-6 w-16 bg-white/[0.06] rounded-full" />
                  <div className="h-3 w-20 bg-white/[0.04] rounded" />
                </div>
              ))}
            </div>
          </div>
        );
      case 'chart':
        return (
          <div className="glass-card p-6 animate-pulse">
            <div className="h-4 w-32 bg-white/[0.06] rounded mb-2" />
            <div className="h-3 w-48 bg-white/[0.04] rounded mb-6" />
            <div className="h-[260px] bg-white/[0.03] rounded-xl" />
          </div>
        );
      default:
        return (
          <div className="h-12 bg-white/[0.06] rounded-xl animate-pulse" />
        );
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>{renderSkeleton()}</div>
      ))}
    </>
  );
}
