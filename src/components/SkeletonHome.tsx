/**
 * Tampilan skeleton loading singkat saat memuat Beranda.
 */
export function SkeletonHome() {
  return (
    <div className="p-5 space-y-4 animate-pulse" aria-label="Memuat beranda">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-blue-200/70" />
          <div className="space-y-1.5">
            <div className="w-28 h-3 rounded-full bg-slate-200" />
            <div className="w-24 h-4 rounded-full bg-slate-300" />
          </div>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-200" />
      </div>

      {/* Hero skeleton */}
      <div className="h-40 rounded-3xl bg-blue-300/60" />

      {/* Join room card skeleton */}
      <div className="h-20 rounded-2xl bg-white border border-slate-100" />

      {/* 3 stats skeleton */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-24 rounded-2xl bg-white border border-slate-100" />
        <div className="h-24 rounded-2xl bg-white border border-slate-100" />
        <div className="h-24 rounded-2xl bg-white border border-slate-100" />
      </div>

      {/* Practice list skeleton */}
      <div className="space-y-2.5 pt-1">
        <div className="w-36 h-4 rounded-full bg-slate-300" />
        <div className="h-20 rounded-2xl bg-white border border-slate-100" />
        <div className="h-20 rounded-2xl bg-white border border-slate-100" />
      </div>
    </div>
  );
}
