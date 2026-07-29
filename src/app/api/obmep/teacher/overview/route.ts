import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { select } from "@/lib/obmep/sb";
import { readTeacher } from "@/lib/obmep/session";

export const runtime = "nodejs";

interface StudentRow { id: string; name: string; pin_hash: string | null; claimed_at: string | null }
interface ProgressRow { student_id: string; item_key: string }

export async function GET(req: NextRequest) {
  return guard(async () => {
    const t = readTeacher(req);
    if (!t) return fail(401, "sem_sessao");

    const cls = (await select<{ id: string; name: string }>(
      `/classes?id=eq.${t.cid}&select=id,name`,
    ))[0];
    if (!cls) return fail(404, "turma_nao_encontrada");

    const students = await select<StudentRow>(
      `/students?class_id=eq.${t.cid}&select=id,name,pin_hash,claimed_at&order=name.asc`,
    );
    const ids = students.map((s) => s.id);
    const rows = ids.length
      ? await select<ProgressRow>(
          `/progress?student_id=in.(${ids.join(",")})&select=student_id,item_key`,
        )
      : [];

    // per-student: list of done item_keys (client aggregates by topic/level)
    const byStudent: Record<string, string[]> = {};
    for (const r of rows) (byStudent[r.student_id] ||= []).push(r.item_key);

    return ok({
      class: cls,
      students: students.map((s) => ({
        id: s.id,
        name: s.name,
        claimed: !!s.pin_hash,
        items: byStudent[s.id] || [],
      })),
    });
  });
}
