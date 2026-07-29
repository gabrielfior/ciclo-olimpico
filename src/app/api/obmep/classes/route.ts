import { NextRequest } from "next/server";
import { guard, ok } from "@/lib/obmep/api";
import { select } from "@/lib/obmep/sb";

export const runtime = "nodejs";

interface ClassRow { id: string; name: string; ano: number | null }

export async function GET(_req: NextRequest) {
  return guard(async () => {
    const classes = await select<ClassRow>("/classes?select=id,name,ano&order=name.asc");
    return ok({ classes });
  });
}
