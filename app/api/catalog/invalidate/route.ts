import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { isSameOrigin } from "@/lib/security";
import { invalidateCatalogCache } from "@/lib/redis-cache";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  const { user, isAdmin } = await getAdminAccess();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  const ok = await invalidateCatalogCache();
  return NextResponse.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
