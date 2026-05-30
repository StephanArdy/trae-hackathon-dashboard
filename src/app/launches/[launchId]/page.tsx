import { ContentCarousel } from "@/components/content-carousel";
import type { LaunchStatus } from "@/types/db";
import { createClient } from "@/utils/supabase/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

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
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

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

  if (launchError) throw launchError;
  if (!launch) notFound();

  const { data: contents, error: contentsError } = await supabase
    .from("platform_contents")
    .select(
      "id,platform,copy,thumbnail_url,video_url,video_status,post_status,created_at",
    )
    .eq("launch_id", launchId)
    .order("created_at", { ascending: true });

  if (contentsError) throw contentsError;

  return (
    <main className="flex-1">
      {/* Hero */}
      <div className="border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Launches
          </Link>

          <div className="mt-12 text-center">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {launch.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`size-1.5 rounded-full ${statusDot[launch.status as LaunchStatus]}`}
                />
                <span className="font-mono text-xs text-muted-foreground">
                  {statusLabel[launch.status as LaunchStatus]}
                </span>
              </div>

              <span className="hidden text-border sm:block">|</span>

              <time className="font-mono text-xs tabular-nums text-muted-foreground">
                {formatDate(launch.created_at)}
              </time>

              {launch.source_url && (
                <>
                  <span className="hidden text-border sm:block">|</span>
                  <a
                    href={launch.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition hover:text-foreground"
                  >
                    Source
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </>
              )}
            </div>

            {launch.summary?.trim() && (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {launch.summary}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content section */}
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between gap-6">
          <h2 className="text-xl font-semibold tracking-tight">
            Platform Content
          </h2>
          {contents.length > 0 && (
            <span className="font-mono text-sm tabular-nums text-muted-foreground">
              {contents.length}
            </span>
          )}
        </div>
        <div className="mt-3 border-t border-border" />

        {contents.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed px-6 py-14 text-center">
            <p className="text-sm font-medium">Belum ada konten platform</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Konten akan muncul di sini setelah tersedia.
            </p>
          </div>
        ) : (
          <div className="mt-8 px-5">
            <ContentCarousel launchId={launchId} contents={contents} />
          </div>
        )}
      </div>
    </main>
  );
}
