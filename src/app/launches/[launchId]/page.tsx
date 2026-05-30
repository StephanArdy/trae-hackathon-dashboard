import { PlatformContentCard } from "@/components/platform-content-card";
import { StatusBadge } from "@/components/status-badge";
import type { BadgeTone } from "@/components/status-badge";
import type { LaunchStatus } from "@/types/db";
import { createClient } from "@/utils/supabase/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

const launchToneByStatus: Record<LaunchStatus, BadgeTone> = {
  generating: "muted",
  ready: "success",
  archived: "neutral",
};

export default async function LaunchDetailPage({
  params,
}: {
  params: Promise<{ launchId: string }>;
}) {
  const { launchId } = await params;
  const supabase = await createClient();

  const { data: launch, error: launchError } = await supabase
    .from("launches")
    .select("id,title,summary,status,source_url,created_at")
    .eq("id", launchId)
    .maybeSingle();

  if (launchError) {
    throw launchError;
  }

  if (!launch) {
    notFound();
  }

  const { data: contents, error: contentsError } = await supabase
    .from("platform_contents")
    .select(
      "id,platform,copy,thumbnail_url,video_url,video_status,post_status,created_at",
    )
    .eq("launch_id", launchId)
    .order("created_at", { ascending: true });

  if (contentsError) {
    throw contentsError;
  }

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight">
                  {launch.title}
                </h1>
                <StatusBadge
                  status={launch.status}
                  toneByStatus={launchToneByStatus}
                />
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {launch.summary?.trim() ? launch.summary : "Tanpa ringkasan."}
              </p>
            </div>

            {launch.source_url ? (
              <a
                href={launch.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium shadow-sm transition hover:bg-muted"
              >
                Source
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Konten per platform
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Semua konten yang di-generate untuk launch ini.
              </p>
            </div>
          </div>

          {contents.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed bg-card p-10 text-center">
              <p className="text-sm font-medium">Belum ada konten platform</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Konten akan muncul di sini setelah tersedia.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {contents.map((content) => (
                <PlatformContentCard
                  key={content.id}
                  launchId={launchId}
                  contentId={content.id}
                  platform={content.platform}
                  copy={content.copy}
                  thumbnailUrl={content.thumbnail_url}
                  videoUrl={content.video_url}
                  videoStatus={content.video_status}
                  postStatus={content.post_status}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
