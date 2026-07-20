export function ModuleCardSkeleton() {
  return (
    <div className="rounded-xl2 border border-border bg-surface overflow-hidden">
      <div className="skeleton h-32" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-3.5 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  );
}

export function PdfCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="skeleton h-11 w-9 rounded-md shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3.5 w-1/2 rounded" />
        <div className="skeleton h-3 w-1/4 rounded" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ModuleCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="mb-8 flex items-end justify-between">
        <div className="space-y-2">
          <div className="skeleton h-6 w-56 rounded" />
          <div className="skeleton h-3.5 w-72 rounded" />
        </div>
        <div className="skeleton h-10 w-72 rounded-xl" />
      </div>
      <div className="mb-10 flex gap-4 overflow-hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-20 w-72 shrink-0 rounded-xl2" />
        ))}
      </div>
      <div className="mb-10 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="skeleton h-40 rounded-xl2" />
        <div className="skeleton h-40 rounded-xl2" />
      </div>
      <CardGridSkeleton count={4} />
    </div>
  );
}
