import { NextResponse } from "next/server";
import { NotConfigured } from "./sb";

export const runtime = "nodejs";

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}
export function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

/** Wrap a handler so NotConfigured → 503 and unexpected errors → 500. */
export async function guard(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof NotConfigured) return fail(503, "backend_unconfigured");
    console.error("[obmep api]", e);
    return fail(500, "server_error");
  }
}
