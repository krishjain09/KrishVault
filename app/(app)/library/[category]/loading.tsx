import { CardGridSkeleton } from "@/components/shared/Skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="mb-8 flex items-center gap-4">
        <div className="skeleton h-14 w-14 shrink-0 rounded-xl2" />
        <div className="space-y-2">
          <div className="skeleton h-3 w-16 rounded" />
          <div className="skeleton h-6 w-48 rounded" />
        </div>
      </div>
      <CardGridSkeleton count={8} />
    </div>
  );
}
