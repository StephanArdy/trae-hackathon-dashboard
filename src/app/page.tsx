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
    <main className="flex-1">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Launches</h1>
            <p className="text-sm text-muted-foreground">
              Semua launch yang pernah dibuat, diurutkan dari yang terbaru.
            </p>
          </div>
        </div>

        {launches.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed bg-card p-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Rocket className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold">Belum ada launch</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Saat launch pertama dibuat, daftar akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
