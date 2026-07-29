import { NextRequest } from "next/server";
import { guard, fail, ok } from "@/lib/obmep/api";
import { insert } from "@/lib/obmep/sb";
import { hashPin } from "@/lib/obmep/crypto";

export const runtime = "nodejs";

/**
 * Pre-load a class roster + teacher PIN.
 * POST { secret, class:{name,ano,teacherPin}, students:[name,...] }
 * Students start unclaimed (pin_hash null); each claims their name on first login.
 */
export async function POST(req: NextRequest) {
  return guard(async () => {
    const body = await req.json();
    const adminSecret = process.env.OBMEP_ADMIN_SECRET;
    if (!adminSecret) return fail(503, "backend_unconfigured");
    if (body?.secret !== adminSecret) return fail(401, "nao_autorizado");

    const cls = body?.class;
    const names: string[] = Array.isArray(body?.students) ? body.students : [];
    if (!cls?.name || !/^\d{4,8}$/.test(String(cls?.teacherPin ?? "")))
      return fail(400, "turma_invalida");

    const [created] = await insert<{ id: string }>("classes", {
      name: cls.name,
      ano: cls.ano ?? null,
      teacher_pin_hash: hashPin(String(cls.teacherPin)),
    });

    const clean = [...new Set(names.map((n) => String(n).trim()).filter(Boolean))];
    if (clean.length) {
      await insert("students", clean.map((name) => ({ class_id: created.id, name })));
    }
    return ok({ classId: created.id, students: clean.length });
  });
}
