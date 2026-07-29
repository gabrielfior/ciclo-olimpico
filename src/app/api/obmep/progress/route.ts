import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { select, upsertProgress } from "@/lib/obmep/sb";
import { readStudent } from "@/lib/obmep/session";

export const runtime = "nodejs";

interface ProgressRow { item_key: string; done: boolean }
const KEY_RE = /^(q:\d-\d{4}-\d+|exam:\d{4}-f\d-n\d:[ps])$/;

export async function GET(req: NextRequest) {
  return guard(async () => {
    const s = readStudent(req);
    if (!s) return fail(401, "sem_sessao");
    const rows = await select<ProgressRow>(`/progress?student_id=eq.${s.sid}&select=item_key,done`);
    const map: Record<string, boolean> = {};
    for (const p of rows) if (p.done) map[p.item_key] = true;
    return ok({ progress: map });
  });
}

export async function POST(req: NextRequest) {
  return guard(async () => {
    const s = readStudent(req);
    if (!s) return fail(401, "sem_sessao");
    const { itemKey, done } = await req.json();
    if (typeof itemKey !== "string" || !KEY_RE.test(itemKey)) return fail(400, "chave_invalida");
    await upsertProgress(s.sid, itemKey, !!done);
    return ok({ ok: true });
  });
}
