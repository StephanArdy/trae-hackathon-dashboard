"use client";

import { PlatformContentCard } from "@/components/platform-content-card";
import type { PostStatus, VideoStatus } from "@/types/db";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

type ContentItem = {
  id: string;
  platform: string;
  copy: string;
  thumbnail_url: string | null;
  video_url: string | null;
  video_status: VideoStatus;
  post_status: PostStatus;
};

type Props = {
  launchId: string;
  contents: ContentItem[];
};

export function ContentCarousel({ launchId, contents }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  function scroll(direction: "left" | "right") {
    ref.current?.scrollBy({
      left: direction === "left" ? -304 : 304,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className="absolute -left-5 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-background shadow-sm transition hover:bg-muted"
      >
        <ChevronLeft className="size-4" />
      </button>

      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto px-1 pb-2 [scroll-snap-type:x_mandatory] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {contents.map((content) => (
          <div
            key={content.id}
            className="w-72 shrink-0 [scroll-snap-align:start]"
          >
            <PlatformContentCard
              launchId={launchId}
              contentId={content.id}
              platform={content.platform}
              copy={content.copy}
              thumbnailUrl={content.thumbnail_url}
              videoUrl={content.video_url}
              videoStatus={content.video_status}
              postStatus={content.post_status}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className="absolute -right-5 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-background shadow-sm transition hover:bg-muted"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
