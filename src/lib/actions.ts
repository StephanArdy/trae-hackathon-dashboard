"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

function requiredEnv(name: "AYRSHARE_API_KEY") {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing ${name}. Set it in .env and restart the dev server.`,
    );
  }

  return value;
}

async function parseJsonResponse(response: Response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    return { status: "error", error: text };
  }
}

export async function postContent(contentId: string) {
  const supabase = await createClient();

  const { data: content, error } = await supabase
    .from("platform_contents")
    .select(
      "id,launch_id,platform,copy,thumbnail_url,video_url,video_status,post_status,post_attempts",
    )
    .eq("id", contentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!content) {
    throw new Error("Content not found.");
  }

  if (content.platform !== "linkedin") {
    throw new Error("Only LinkedIn content can be posted.");
  }

  if (
    content.post_status === "posting" ||
    content.post_status === "posted" ||
    content.post_status === "rejected"
  ) {
    return;
  }

  const { error: postingError } = await supabase
    .from("platform_contents")
    .update({ post_status: "posting" })
    .eq("id", contentId);

  if (postingError) {
    throw postingError;
  }

  const mediaUrls: string[] =
    content.video_status === "ready" && content.video_url
      ? [content.video_url]
      : content.thumbnail_url
        ? [content.thumbnail_url]
        : [];

  const response = await fetch("https://api.ayrshare.com/api/post", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${requiredEnv("AYRSHARE_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      post: content.copy,
      platforms: ["linkedin"],
      mediaUrls,
    }),
    cache: "no-store",
  });

  const result = await parseJsonResponse(response);
  const ok = result?.status === "success";

  const { error: updateError } = await supabase
    .from("platform_contents")
    .update({
      post_status: ok ? "posted" : "failed",
      post_result: result,
      post_attempts: (content.post_attempts ?? 0) + 1,
    })
    .eq("id", contentId);

  if (updateError) {
    throw updateError;
  }

  revalidatePath("/");
  revalidatePath(`/launches/${content.launch_id}`);
  revalidatePath(`/launches/${content.launch_id}/contents/${content.id}`);
}

export async function rejectContent(contentId: string, reason: string) {
  const trimmed = reason.trim();
  if (!trimmed) {
    throw new Error("Reason is required.");
  }

  const supabase = await createClient();

  const { data: content, error } = await supabase
    .from("platform_contents")
    .select("id,launch_id")
    .eq("id", contentId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!content) {
    throw new Error("Content not found.");
  }

  const { error: updateError } = await supabase
    .from("platform_contents")
    .update({ post_status: "rejected", rejected_reason: trimmed })
    .eq("id", contentId);

  if (updateError) {
    throw updateError;
  }

  revalidatePath("/");
  revalidatePath(`/launches/${content.launch_id}`);
  revalidatePath(`/launches/${content.launch_id}/contents/${content.id}`);
}
