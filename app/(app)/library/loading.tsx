import { ModuleCardSkeleton } from "@/components/shared/Skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="skeleton mb-1 h-6 w-32 rounded" />
      <div className="skeleton mb-10 h-3.5 w-56 rounded" />
      {Array.from({ length: 2 }).map((_, s) => (
        <div key={s} className="mb-10">
          <div className="skeleton mb-4 h-4 w-40 rounded" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-40 shrink-0">
                <ModuleCardSkeleton />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
