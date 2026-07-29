import { guard, ok } from "@/lib/obmep/api";
import { clearCookie, STUDENT_COOKIE, TEACHER_COOKIE } from "@/lib/obmep/session";

export const runtime = "nodejs";

export async function POST() {
  return guard(async () => {
    const res = ok({ ok: true });
    clearCookie(res, STUDENT_COOKIE);
    clearCookie(res, TEACHER_COOKIE);
    return res;
  });
}
