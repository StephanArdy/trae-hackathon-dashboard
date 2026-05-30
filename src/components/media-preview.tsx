import { cn } from "@/lib/utils";
import type { VideoStatus } from "@/types/db";
import { ImageIcon, VideoIcon } from "lucide-react";

type Props = {
  thumbnailUrl: string | null;
  videoUrl: string | null;
  videoStatus: VideoStatus;
  size?: "sm" | "lg";
  className?: string;
};

export function MediaPreview({
  thumbnailUrl,
  videoUrl,
  videoStatus,
  size = "sm",
  className,
}: Props) {
  const sizeClasses =
    size === "lg" ? "aspect-video w-full" : "h-16 w-16 shrink-0 rounded-xl";

  if (videoStatus === "ready" && videoUrl && size === "lg") {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-2xl border bg-muted/40",
          sizeClasses,
          className,
        )}
      >
        <video
          src={videoUrl}
          poster={thumbnailUrl ?? undefined}
          controls
          playsInline
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (videoStatus === "pending") {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border bg-muted/40 px-3 text-center text-xs text-muted-foreground",
          sizeClasses,
          className,
        )}
      >
        Video sedang digenerate...
      </div>
    );
  }

  if (thumbnailUrl) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border bg-muted/40",
          sizeClasses,
          className,
        )}
      >
        <img
          src={thumbnailUrl}
          alt=""
          className={cn(
            "h-full w-full object-cover",
            size === "lg" ? "" : "rounded-xl",
          )}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-xl border bg-muted/40 text-muted-foreground",
        sizeClasses,
        className,
      )}
    >
      {videoUrl ? (
        <VideoIcon className={cn(size === "lg" ? "size-8" : "size-5")} />
      ) : (
        <ImageIcon className={cn(size === "lg" ? "size-8" : "size-5")} />
      )}
    </div>
  );
}
