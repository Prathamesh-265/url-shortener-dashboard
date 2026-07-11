import { ReactNode } from "react";
import { Skeleton } from "../ui/Skeleton";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  accent?: "mint" | "amber" | "default";
  isLoading?: boolean;
}

const accentClasses = {
  mint: "text-mint bg-mint/10",
  amber: "text-amber bg-amber/10",
  default: "text-text bg-surfaceHover",
};

export function StatCard({
  label,
  value,
  icon,
  accent = "default",
  isLoading,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">
          {label}
        </span>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentClasses[accent]}`}
        >
          {icon}
        </div>
      </div>
      {isLoading ? (
        <Skeleton className="mt-3 h-8 w-20" />
      ) : (
        <p className="mt-3 font-display text-2xl font-semibold text-text">
          {value}
        </p>
      )}
    </div>
  );
}
