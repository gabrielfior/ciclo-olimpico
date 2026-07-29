import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { select, patch } from "@/lib/obmep/sb";
import { readTeacher } from "@/lib/obmep/session";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  return guard(async () => {
    const t = readTeacher(req);
    if (!t) return fail(401, "sem_sessao");
    const { studentId } = await req.json();
    if (!studentId) return fail(400, "dados_invalidos");

    // ensure the student belongs to the teacher's class
    const rows = await select<{ id: string }>(
      `/students?id=eq.${studentId}&class_id=eq.${t.cid}&select=id`,
    );
    if (!rows[0]) return fail(403, "fora_da_turma");

    await patch("students", `id=eq.${studentId}`, { pin_hash: null, claimed_at: null });
    return ok({ ok: true });
  });
}
