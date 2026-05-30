"use client";

import { postContent } from "@/lib/actions";
import type { PostStatus } from "@/types/db";
import { Loader2 } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";

type Props = {
  contentId: string;
  postStatus: PostStatus;
};

export function PostButton({ contentId, postStatus }: Props) {
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const isLocked =
    isPending ||
    postStatus === "posting" ||
    postStatus === "posted" ||
    postStatus === "rejected";

  const label =
    postStatus === "failed" ? "Retry Post to LinkedIn" : "Post to LinkedIn";

  return (
    <div className="space-y-2">
      <Button
        type="button"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              await postContent(contentId);
            } catch (e) {
              setError(e instanceof Error ? e.message : String(e));
            }
          });
        }}
        disabled={isLocked}
      >
        {isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
        {label}
      </Button>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
