import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { listVisitorLogs, recordVisitorLog } from "@/lib/data-store";

const visitorSchema = z.object({
  sessionId: z.string().min(4).max(100),
  path: z.string().min(1).max(150),
  deviceType: z.enum(["Mobile", "Tablet", "Desktop"]).default("Desktop"),
  browser: z.string().max(80).default("Unknown"),
  referrer: z.string().max(250).optional(),
  screenSize: z.string().max(40).optional(),
});

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit") || 150), 500);
    const visitors = await listVisitorLogs(limit);
    return NextResponse.json({ visitors });
  } catch (err) {
    console.error("GET /api/visitors error:", err);
    return NextResponse.json(
      { error: "Failed to load visitor logs." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = visitorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const userAgent = request.headers.get("user-agent") || undefined;
    await recordVisitorLog({
      ...parsed.data,
      userAgent,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/visitors error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
