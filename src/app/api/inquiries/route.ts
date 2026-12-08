import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createInquiry, getStoreSetting, listInquiries } from "@/lib/data-store";
import { buildCustomInquiryWhatsAppUrl } from "@/lib/whatsapp";

const inquirySchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  phone: z.string().min(10, "Please enter a valid mobile/WhatsApp number."),
  email: z.string().email().optional().or(z.literal("")),
  occasion: z.string().min(2, "Please mention the occasion."),
  eventDate: z.string().optional(),
  servings: z.string().optional(),
  flavorPreference: z.string().optional(),
  dietary: z.enum(["Eggless", "With Egg"]).default("Eggless"),
  budget: z.string().optional(),
  message: z.string().min(5, "Tell us a little about your dream cake!"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const inquiries = await listInquiries();
    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry form" },
        { status: 400 }
      );
    }

    const [inquiry, settings] = await Promise.all([
      createInquiry(parsed.data),
      getStoreSetting(),
    ]);

    const whatsappUrl = buildCustomInquiryWhatsAppUrl(
      inquiry,
      settings.whatsappNumber,
      settings.storeName
    );

    return NextResponse.json({ inquiry, whatsappUrl }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
