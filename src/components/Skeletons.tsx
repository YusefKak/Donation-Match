export function OrgCardSkeleton() {
  return (
    <div className="card-surface flex flex-col gap-4 rounded-3xl p-5 shadow-[var(--shadow-soft)] sm:p-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200 dark:bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-2.5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="h-14 w-14 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-6 w-16 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
        ))}
      </div>
      <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
      <div className="flex gap-2">
        <div className="h-8 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-8 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
      </div>
    </div>
  );
}
