import { NextRequest } from "next/server";
import { guard, ok } from "@/lib/obmep/api";
import { select } from "@/lib/obmep/sb";

export const runtime = "nodejs";

interface StudentRow { id: string; name: string; pin_hash: string | null }

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return guard(async () => {
    const { id } = await ctx.params;
    const rows = await select<StudentRow>(
      `/students?class_id=eq.${id}&select=id,name,pin_hash&order=name.asc`,
    );
    // never expose the hash — only whether the name is already claimed
    const students = rows.map((r) => ({ id: r.id, name: r.name, claimed: !!r.pin_hash }));
    return ok({ students });
  });
}
