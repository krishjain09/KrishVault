import { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6">
      <div className="h-12 w-12 rounded-2xl bg-elevated border border-border flex items-center justify-center mb-4">
        <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
      </div>
      <p className="text-sm text-primary font-medium">{title}</p>
      {hint && <p className="text-sm text-secondary mt-1 max-w-xs">{hint}</p>}
    </div>
  );
}
