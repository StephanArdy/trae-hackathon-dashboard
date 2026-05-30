import { LaunchCard } from "@/components/launch-card";
import { createClient } from "@/utils/supabase/server";
import { Rocket } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: launches, error } = await supabase
    .from("launches")
    .select("id,title,summary,status,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const launchIds = launches.map((launch) => launch.id);

  const platformCountByLaunchId = new Map<string, number>();

  if (launchIds.length > 0) {
    const { data: platformRows, error: platformError } = await supabase
      .from("platform_contents")
      .select("launch_id")
      .in("launch_id", launchIds);

    if (platformError) {
      throw platformError;
    }

    for (const row of platformRows) {
      platformCountByLaunchId.set(
        row.launch_id,
        (platformCountByLaunchId.get(row.launch_id) ?? 0) + 1,
      );
    }
  }

  return (
    <main className="flex-1 flex flex-col">
      <div className="mx-auto w-full max-w-7xl flex-1 flex flex-col px-4 py-12 sm:px-6 lg:px-10">
        <div className="flex items-baseline justify-between gap-6">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Launches
          </h1>
          {launches.length > 0 && (
            <span className="font-mono text-sm tabular-nums text-muted-foreground">
              {launches.length}
            </span>
          )}
        </div>
        <div className="mt-4 border-t border-border" />

        {launches.length === 0 ? (
          <div className="mt-10 flex-1 flex items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center sm:px-10">
            <div>
              <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Rocket className="size-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-base font-semibold">
                Belum ada launch
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Saat launch pertama dibuat, daftar akan muncul di sini.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-[minmax(240px,auto)]">
            {launches.map((launch) => (
              <LaunchCard
                key={launch.id}
                id={launch.id}
                title={launch.title}
                summary={launch.summary}
                status={launch.status}
                createdAt={launch.created_at}
                platformCount={platformCountByLaunchId.get(launch.id) ?? 0}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
