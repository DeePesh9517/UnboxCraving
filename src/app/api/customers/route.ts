import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listCustomers } from "@/lib/data-store";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const customers = await listCustomers(search);
    return NextResponse.json({ customers });
  } catch (err) {
    console.error("GET /api/customers error:", err);
    return NextResponse.json(
      { error: "Failed to load customers." },
      { status: 500 }
    );
  }
}
