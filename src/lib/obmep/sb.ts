// Minimal Supabase (PostgREST) client over fetch — no npm dependency.
// Uses the service-role key, so this file MUST only ever run on the server.

export class NotConfigured extends Error {
  constructor() {
    super("obmep backend not configured");
  }
}

function cfg() {
  const url = process.env.OBMEP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  // service_role / "secret" key — accepts a few common env names
  const key =
    process.env.OBMEP_SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function isConfigured() {
  return cfg() !== null && !!process.env.OBMEP_SESSION_SECRET;
}

export function sessionSecret() {
  const s = process.env.OBMEP_SESSION_SECRET;
  if (!s) throw new NotConfigured();
  return s;
}

async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  const c = cfg();
  if (!c) throw new NotConfigured();
  return fetch(`${c.url}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: c.key,
      Authorization: `Bearer ${c.key}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
}

export async function select<T = unknown>(path: string): Promise<T[]> {
  const res = await rest(path, { method: "GET" });
  if (!res.ok) throw new Error(`select ${path} → ${res.status} ${await res.text()}`);
  return (await res.json()) as T[];
}

export async function insert<T = unknown>(table: string, rows: unknown): Promise<T[]> {
  const res = await rest(`/${table}`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`insert ${table} → ${res.status} ${await res.text()}`);
  return (await res.json()) as T[];
}

export async function patch(table: string, filter: string, values: unknown): Promise<void> {
  const res = await rest(`/${table}?${filter}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(values),
  });
  if (!res.ok) throw new Error(`patch ${table} → ${res.status} ${await res.text()}`);
}

/** Upsert one progress row (or delete it when done=false). */
export async function upsertProgress(studentId: string, itemKey: string, done: boolean): Promise<void> {
  if (!done) {
    const res = await rest(
      `/progress?student_id=eq.${studentId}&item_key=eq.${encodeURIComponent(itemKey)}`,
      { method: "DELETE", headers: { Prefer: "return=minimal" } },
    );
    if (!res.ok) throw new Error(`delete progress → ${res.status}`);
    return;
  }
  const res = await rest(`/progress?on_conflict=student_id,item_key`, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ student_id: studentId, item_key: itemKey, done: true, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`upsert progress → ${res.status} ${await res.text()}`);
}
