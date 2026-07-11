import { cn } from "../../lib/utils";

interface BadgeProps {
  variant: "active" | "disabled" | "expired";
  children: React.ReactNode;
}

const variantClasses: Record<BadgeProps["variant"], string> = {
  active: "bg-mint/10 text-mint border-mint/30",
  disabled: "bg-muted/10 text-muted border-border",
  expired: "bg-amber/10 text-amber border-amber/30",
};

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        variantClasses[variant]
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          variant === "active" && "bg-mint animate-pulse",
          variant === "disabled" && "bg-muted",
          variant === "expired" && "bg-amber"
        )}
      />
      {children}
    </span>
  );
}
