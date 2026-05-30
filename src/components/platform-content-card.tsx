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

  if (normalized === "linkedin") {
    return { label: "LinkedIn", Icon: BriefcaseBusiness };
  }

  if (normalized === "twitter" || normalized === "x") {
    return { label: "X", Icon: X };
  }

  if (normalized === "instagram") {
    return { label: "Instagram", Icon: Camera };
  }

  if (normalized === "tiktok") {
    return { label: "TikTok", Icon: Music2 };
  }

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
        "group flex items-start gap-4 rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <MediaPreview
        thumbnailUrl={thumbnailUrl}
        videoUrl={videoUrl}
        videoStatus={videoStatus}
        size="sm"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight">
                {label}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {platform}
              </p>
            </div>
          </div>

          <StatusBadge status={postStatus} toneByStatus={postToneByStatus} />
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
          {copy?.trim() ? copy : "Tanpa copy."}
        </p>
      </div>
    </Link>
  );
}
