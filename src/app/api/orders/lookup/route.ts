import { NextResponse } from "next/server";
import { lookupOrder } from "@/lib/data-store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim() || "";
    const phone = searchParams.get("phone")?.trim() || "";

    if (!code || phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Please enter both your Order ID and 10-digit phone number." },
        { status: 400 }
      );
    }

    const order = await lookupOrder(code, phone);
    if (!order) {
      return NextResponse.json(
        { error: "No matching order found. Please check your Order ID & phone." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/lookup error:", err);
    return NextResponse.json(
      { error: "Unable to look up order right now." },
      { status: 500 }
    );
  }
}
