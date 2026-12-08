import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getStoreSetting, updateStoreSetting } from "@/lib/data-store";

const patchSettingsSchema = z.object({
  storeName: z.string().min(2).max(80).optional(),
  tagline: z.string().min(2).max(160).optional(),
  logoUrl: z.string().max(500).optional().nullable(),
  whatsappNumber: z.string().min(10).max(20).optional(),
  instagramHandle: z.string().max(80).optional(),
  announcementText: z.string().max(260).optional(),
  storeAddress: z.string().max(260).optional(),
  storeHours: z.string().max(120).optional(),
  deliveryFee: z.coerce.number().int().min(0).max(5000).optional(),
  freeDeliveryAbove: z.coerce.number().int().min(0).max(50000).optional(),
});

export async function GET() {
  try {
    const settings = await getStoreSetting();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("GET /api/settings error:", err);
    return NextResponse.json(
      { error: "Failed to load store settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = patchSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid store settings" },
        { status: 400 }
      );
    }

    const settings = await updateStoreSetting(parsed.data);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json(
      { error: "Failed to save store settings." },
      { status: 500 }
    );
  }
}
