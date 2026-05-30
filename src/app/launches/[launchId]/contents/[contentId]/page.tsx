import { MediaPreview } from "@/components/media-preview";
import { PostButton } from "@/components/post-button";
import { RejectDialog } from "@/components/reject-dialog";
import type { BadgeTone } from "@/components/status-badge";
import { StatusBadge } from "@/components/status-badge";
import type { PostStatus } from "@/types/db";
import { createClient } from "@/utils/supabase/server";
import { ArrowLeft, BriefcaseBusiness, Camera, Music2, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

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

function stringifyResult(value: unknown) {
  if (value == null) return null;
  if (typeof value === "string") return value;

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function extractError(postResult: unknown) {
  if (!postResult || typeof postResult !== "object") return null;

  const record = postResult as Record<string, unknown>;
  const error = record.error ?? record.message ?? record.detail;

  if (typeof error === "string") return error;
  return stringifyResult(error);
}

export default async function PlatformContentDetailPage({
  params,
}: {
  params: Promise<{ launchId: string; contentId: string }>;
}) {
  const { launchId, contentId } = await params;
  const supabase = await createClient();

  const { data: content, error } = await supabase
    .from("platform_contents")
    .select(
      "id,launch_id,platform,copy,thumbnail_url,video_url,video_status,post_status,post_result",
    )
    .eq("id", contentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!content || content.launch_id !== launchId) {
    notFound();
  }

  const { label, Icon } = platformMeta(content.platform);
  const postResultText = stringifyResult(content.post_result);
  const errorText = extractError(content.post_result);

  const isLinkedIn = content.platform.toLowerCase() === "linkedin";

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/launches/${launchId}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="flex-1 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h1 className="truncate text-lg font-semibold tracking-tight">
                      {label}
                    </h1>
                    <p className="truncate text-sm text-muted-foreground">
                      {content.platform}
                    </p>
                  </div>
                </div>

                <StatusBadge
                  status={content.post_status}
                  toneByStatus={postToneByStatus}
                />
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-semibold">Copy</h2>
                <div className="rounded-xl border bg-background p-4">
                  <pre className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                    {content.copy?.trim() ? content.copy : "Tanpa copy."}
                  </pre>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-[420px]">
              <div className="space-y-2">
                <h2 className="text-sm font-semibold">Media</h2>
                <MediaPreview
                  thumbnailUrl={content.thumbnail_url}
                  videoUrl={content.video_url}
                  videoStatus={content.video_status}
                  size="lg"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Aksi</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tombol hanya muncul untuk LinkedIn dan status tertentu.
          </p>

          <div className="mt-5 space-y-4">
            {!isLinkedIn ? (
              <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                View only — platform ini tidak dipublish di versi ini
              </div>
            ) : content.post_status === "draft" ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <PostButton
                  contentId={content.id}
                  postStatus={content.post_status}
                />
                <RejectDialog contentId={content.id} />
              </div>
            ) : content.post_status === "failed" ? (
              <div className="space-y-3">
                <div className="rounded-xl border bg-destructive/5 p-4">
                  <p className="text-sm font-semibold text-destructive">
                    Posting gagal
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                    {errorText ?? "Tidak ada detail error."}
                  </p>
                </div>
                <PostButton
                  contentId={content.id}
                  postStatus={content.post_status}
                />
              </div>
            ) : content.post_status === "posted" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={content.post_status}
                    toneByStatus={postToneByStatus}
                  />
                  <p className="text-sm text-muted-foreground">
                    Konten sudah ter-publish.
                  </p>
                </div>

                {postResultText ? (
                  <div className="rounded-xl border bg-background p-4">
                    <p className="text-sm font-semibold">Post result</p>
                    <pre className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-muted-foreground">
                      {postResultText}
                    </pre>
                  </div>
                ) : (
                  <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                    Tidak ada post_result yang tersimpan.
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                Belum ada aksi untuk status ini.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
