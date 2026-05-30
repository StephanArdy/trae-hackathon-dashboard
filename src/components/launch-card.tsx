import { StatusBadge } from "@/components/status-badge";
import type { BadgeTone } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import type { LaunchStatus } from "@/types/db";
import { Calendar, Layers3 } from "lucide-react";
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

const launchToneByStatus: Record<LaunchStatus, BadgeTone> = {
  generating: "muted",
  ready: "success",
  archived: "neutral",
};

function formatDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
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
        "group rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-base font-semibold tracking-tight">
          <span className="block truncate">{title}</span>
        </h3>
        <StatusBadge status={status} toneByStatus={launchToneByStatus} />
      </div>

      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {summary?.trim() ? summary : "Tanpa ringkasan."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Layers3 className="size-3.5" aria-hidden="true" />
          {platformCount} platform
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5" aria-hidden="true" />
          {formatDate(createdAt)}
        </span>
      </div>
    </Link>
  );
}
