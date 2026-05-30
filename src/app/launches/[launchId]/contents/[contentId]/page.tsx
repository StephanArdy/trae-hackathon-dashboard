import { MediaPreview } from "@/components/media-preview";
import { PostButton } from "@/components/post-button";
import { RejectDialog } from "@/components/reject-dialog";
import type { BadgeTone } from "@/components/status-badge";
import { StatusBadge } from "@/components/status-badge";
import type { PostStatus } from "@/types/db";
import { createClient } from "@/utils/supabase/server";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Camera,
  MessageSquare,
  MoreHorizontal,
  Music2,
  Repeat2,
  Send,
  ThumbsUp,
  X,
} from "lucide-react";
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

  if (normalized === "linkedin") return { label: "LinkedIn", Icon: BriefcaseBusiness };
  if (normalized === "twitter" || normalized === "x") return { label: "X", Icon: X };
  if (normalized === "instagram") return { label: "Instagram", Icon: Camera };
  if (normalized === "tiktok") return { label: "TikTok", Icon: Music2 };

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

  const [{ data: content, error }, { data: launch }] = await Promise.all([
    supabase
      .from("platform_contents")
      .select(
        "id,launch_id,platform,copy,thumbnail_url,video_url,video_status,post_status,post_result",
      )
      .eq("id", contentId)
      .maybeSingle(),
    supabase
      .from("launches")
      .select("title")
      .eq("id", launchId)
      .maybeSingle(),
  ]);

  if (error) throw error;
  if (!content || content.launch_id !== launchId) notFound();

  const { label, Icon } = platformMeta(content.platform);
  const postResultText = stringifyResult(content.post_result);
  const errorText = extractError(content.post_result);
  const isLinkedIn = content.platform.toLowerCase() === "linkedin";

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back nav */}
        <Link
          href={`/launches/${launchId}`}
          className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {launch?.title ?? "Kembali"}
        </Link>

        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Post preview */}
          <div className="mx-auto w-full max-w-120 shrink-0 lg:mx-0 lg:w-120">
            <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
              Preview
            </p>

            <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
              {/* Post header */}
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{label}</p>
                    <p className="text-xs text-muted-foreground">Just now · 🌐</p>
                  </div>
                </div>
                <MoreHorizontal className="size-5 shrink-0 text-muted-foreground/50" aria-hidden="true" />
              </div>

              {/* Copy text */}
              <div className="px-4 pb-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {content.copy?.trim() ? content.copy : "Tanpa copy."}
                </p>
              </div>

              {/* Media */}
              <MediaPreview
                thumbnailUrl={content.thumbnail_url}
                videoUrl={content.video_url}
                videoStatus={content.video_status}
                size="lg"
                className="rounded-none border-0"
              />

              {/* Engagement row (decorative) */}
              <div className="flex items-center border-t px-2 py-1">
                {[
                  { Icon: ThumbsUp, label: "Like" },
                  { Icon: MessageSquare, label: "Comment" },
                  { Icon: Repeat2, label: "Repost" },
                  { Icon: Send, label: "Send" },
                ].map(({ Icon: ActionIcon, label: actionLabel }) => (
                  <div
                    key={actionLabel}
                    className="flex flex-1 cursor-default select-none items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-medium text-muted-foreground/60"
                    aria-hidden="true"
                  >
                    <ActionIcon className="size-4" />
                    <span className="hidden sm:inline">{actionLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action panel */}
          <div className="flex-1 space-y-4 lg:sticky lg:top-8">
            {/* Status */}
            <div className="rounded-lg border bg-card p-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-semibold">Status</h2>
                <StatusBadge
                  status={content.post_status}
                  toneByStatus={postToneByStatus}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="rounded-lg border bg-card p-5">
              <h2 className="text-sm font-semibold">Aksi</h2>

              <div className="mt-4 space-y-3">
                {!isLinkedIn ? (
                  <p className="rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
                    View only — platform ini tidak dipublish di versi ini.
                  </p>
                ) : content.post_status === "draft" ? (
                  <div className="flex flex-col gap-3">
                    <PostButton
                      contentId={content.id}
                      postStatus={content.post_status}
                    />
                    <RejectDialog contentId={content.id} />
                  </div>
                ) : content.post_status === "failed" ? (
                  <div className="space-y-3">
                    <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3">
                      <p className="text-xs font-semibold text-destructive">
                        Posting gagal
                      </p>
                      <p className="mt-1 whitespace-pre-wrap wrap-break-word text-xs text-muted-foreground">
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
                    <p className="text-xs text-muted-foreground">
                      Konten sudah ter-publish.
                    </p>
                    {postResultText ? (
                      <div className="rounded-md border bg-muted/20 p-3">
                        <p className="text-xs font-semibold">Post result</p>
                        <pre className="mt-2 whitespace-pre-wrap wrap-break-word text-xs leading-5 text-muted-foreground">
                          {postResultText}
                        </pre>
                      </div>
                    ) : (
                      <p className="rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
                        Tidak ada post_result yang tersimpan.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
                    Belum ada aksi untuk status ini.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
