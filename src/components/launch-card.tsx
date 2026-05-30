import { cn } from "@/lib/utils";
import type { LaunchStatus } from "@/types/db";
import { ArrowUpRight, Layers3 } from "lucide-react";
import Link from "next/link";

type Props = {
  id: string;
  title: string;
  summary: string | null;
  status: LaunchStatus;
  platformCount: number;
  createdAt: string;
  className?: string;
};

const statusDot: Record<LaunchStatus, string> = {
  generating: "bg-amber-400",
  ready: "bg-emerald-500",
  archived: "bg-muted-foreground/40",
};

const statusLabel: Record<LaunchStatus, string> = {
  generating: "Generating",
  ready: "Ready",
  archived: "Archived",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function LaunchCard({
  id,
  title,
  summary,
  status,
  platformCount,
  createdAt,
  className,
}: Props) {
  return (
    <Link
      href={`/launches/${id}`}
      className={cn(
        "group flex h-full flex-col rounded-lg border bg-card p-5 transition hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <time className="font-mono text-[0.7rem] tabular-nums text-muted-foreground">
          {formatDate(createdAt)}
        </time>
        <div className="flex items-center gap-1.5">
          <span className={cn("size-1.5 rounded-full", statusDot[status])} />
          <span className="font-mono text-[0.7rem] text-muted-foreground">
            {statusLabel[status]}
          </span>
        </div>
      </div>

      <div className="mt-3 border-t border-border" />

      <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-snug tracking-tight">
        {title}
      </h3>

      <p className="mt-2 line-clamp-4 flex-1 text-sm leading-relaxed text-muted-foreground">
        {summary?.trim() ? summary : "Tanpa ringkasan."}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] tabular-nums text-muted-foreground">
          <Layers3 className="size-3.5" />
          {platformCount} platform
        </span>
        <ArrowUpRight className="size-4 text-muted-foreground/30 transition-colors group-hover:text-foreground" />
      </div>
    </Link>
  );
}
