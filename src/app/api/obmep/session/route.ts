import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { select, patch } from "@/lib/obmep/sb";
import { hashPin, verifyPin } from "@/lib/obmep/crypto";
import { setStudentCookie } from "@/lib/obmep/session";

export const runtime = "nodejs";

interface StudentRow { id: string; class_id: string; name: string; pin_hash: string | null }
interface ProgressRow { item_key: string; done: boolean }

export async function POST(req: NextRequest) {
  return guard(async () => {
    const { studentId, pin } = await req.json();
    if (!studentId || !/^\d{4}$/.test(String(pin ?? ""))) return fail(400, "pin_invalido");

    const rows = await select<StudentRow>(
      `/students?id=eq.${studentId}&select=id,class_id,name,pin_hash`,
    );
    const student = rows[0];
    if (!student) return fail(404, "aluno_nao_encontrado");

    if (!student.pin_hash) {
      // first login → claim the name by setting the PIN
      await patch("students", `id=eq.${student.id}`, {
        pin_hash: hashPin(pin),
        claimed_at: new Date().toISOString(),
      });
    } else if (!verifyPin(pin, student.pin_hash)) {
      return fail(401, "pin_incorreto");
    }

    const progress = await select<ProgressRow>(
      `/progress?student_id=eq.${student.id}&select=item_key,done`,
    );
    const map: Record<string, boolean> = {};
    for (const p of progress) if (p.done) map[p.item_key] = true;

    const res = ok({ student: { id: student.id, name: student.name, classId: student.class_id }, progress: map });
    setStudentCookie(res, { sid: student.id, cid: student.class_id, name: student.name });
    return res;
  });
}
