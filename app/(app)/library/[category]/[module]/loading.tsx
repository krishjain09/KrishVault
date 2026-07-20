import { PdfCardSkeleton } from "@/components/shared/Skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-8 py-10">
      <div className="skeleton mb-1 h-3 w-40 rounded" />
      <div className="skeleton mb-8 mt-2 h-6 w-64 rounded" />
      <div className="grid gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <PdfCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
