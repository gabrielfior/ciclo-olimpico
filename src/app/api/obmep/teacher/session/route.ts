import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { select } from "@/lib/obmep/sb";
import { verifyPin } from "@/lib/obmep/crypto";
import { setTeacherCookie } from "@/lib/obmep/session";

export const runtime = "nodejs";

interface ClassRow { id: string; name: string; teacher_pin_hash: string }

export async function POST(req: NextRequest) {
  return guard(async () => {
    const { classId, pin } = await req.json();
    if (!classId || !pin) return fail(400, "dados_invalidos");
    const rows = await select<ClassRow>(
      `/classes?id=eq.${classId}&select=id,name,teacher_pin_hash`,
    );
    const cls = rows[0];
    if (!cls) return fail(404, "turma_nao_encontrada");
    if (!verifyPin(String(pin), cls.teacher_pin_hash)) return fail(401, "pin_incorreto");
    const res = ok({ class: { id: cls.id, name: cls.name } });
    setTeacherCookie(res, { cid: cls.id });
    return res;
  });
}
