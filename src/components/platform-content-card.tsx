import type { BadgeTone } from "@/components/status-badge";
import { StatusBadge } from "@/components/status-badge";
import { MediaPreview } from "@/components/media-preview";
import { cn } from "@/lib/utils";
import type { PostStatus, VideoStatus } from "@/types/db";
import { BriefcaseBusiness, Camera, Music2, X } from "lucide-react";
import Link from "next/link";

type Props = {
  launchId: string;
  contentId: string;
  platform: string;
  copy: string;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  videoStatus: VideoStatus;
  postStatus: PostStatus;
  className?: string;
};

const postToneByStatus: Record<PostStatus, BadgeTone> = {
  draft: "muted",
  rejected: "danger",
  posting: "info",
  posted: "success",
  failed: "danger",
};

function platformMeta(platform: string) {
  const normalized = platform.toLowerCase();

  if (normalized === "linkedin") return { label: "LinkedIn", Icon: BriefcaseBusiness };
  if (normalized === "twitter" || normalized === "x") return { label: "X", Icon: X };
  if (normalized === "instagram") return { label: "Instagram", Icon: Camera };
  if (normalized === "tiktok") return { label: "TikTok", Icon: Music2 };

  return { label: platform, Icon: Music2 };
}

export function PlatformContentCard({
  launchId,
  contentId,
  platform,
  copy,
  thumbnailUrl,
  videoUrl,
  videoStatus,
  postStatus,
  className,
}: Props) {
  const { label, Icon } = platformMeta(platform);

  return (
    <Link
      href={`/launches/${launchId}/contents/${contentId}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border bg-card transition hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">{label}</span>
        </div>
        <StatusBadge
          status={postStatus}
          toneByStatus={postToneByStatus}
          className="shrink-0 text-[0.65rem]"
        />
      </div>

      <div className="border-t border-border" />

      <MediaPreview
        thumbnailUrl={thumbnailUrl}
        videoUrl={videoUrl}
        videoStatus={videoStatus}
        size="lg"
        className="rounded-none border-0"
      />

      <div className="border-t border-border" />

      <p className="flex-1 p-4 text-sm leading-relaxed text-muted-foreground line-clamp-3">
        {copy?.trim() ? copy : "Tanpa copy."}
      </p>
    </Link>
  );
}
