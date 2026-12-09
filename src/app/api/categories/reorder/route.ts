import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { reorderCategories } from "@/lib/data-store";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid category order payload." },
        { status: 400 }
      );
    }
    const categories = await reorderCategories(parsed.data.orderedIds);
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("PUT /api/categories/reorder error:", err);
    return NextResponse.json(
      { error: "Failed to reorder categories." },
      { status: 500 }
    );
  }
}
