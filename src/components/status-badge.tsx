import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "muted"
  | "success"
  | "warning"
  | "danger"
  | "info";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-border bg-secondary text-secondary-foreground",
  muted: "border-border bg-muted text-muted-foreground",
  success:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  warning:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  danger:
    "border-destructive/30 bg-destructive/10 text-destructive dark:border-destructive/40",
  info: "border-sky-500/20 bg-sky-500/10 text-sky-800 dark:text-sky-300",
};

type Props = {
  status: string;
  toneByStatus?: Partial<Record<string, BadgeTone>>;
  className?: string;
};

function toLabel(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function StatusBadge({ status, toneByStatus, className }: Props) {
  const tone = toneByStatus?.[status] ?? "neutral";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {toLabel(status)}
    </span>
  );
}
