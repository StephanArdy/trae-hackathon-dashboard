import { supabaseAdmin } from "@/lib/supabase/admin";

export async function selectRows<T>(
  table: string,
  {
    limit = 100,
    columns = "*",
  }: {
    limit?: number;
    columns?: string;
  } = {},
): Promise<T[]> {
  const supabase = supabaseAdmin();
  const { data, error } = await supabase.from(table).select(columns).limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export async function selectSingleRow<T>(
  table: string,
  {
    columns = "*",
    match,
  }: {
    columns?: string;
    match: Record<string, unknown>;
  },
): Promise<T | null> {
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from(table)
    .select(columns)
    .match(match)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? null) as T | null;
}
