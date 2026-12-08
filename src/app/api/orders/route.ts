import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createOrder, getStoreSetting, listOrders } from "@/lib/data-store";
import { buildOrderWhatsAppPayload } from "@/lib/whatsapp";

const orderItemSchema = z.object({
  productId: z.string().optional(),
  productName: z.string().min(1),
  variantLabel: z.string().min(1),
  dietary: z.string().min(1).default("Eggless"),
  flavor: z.string().optional(),
  cakeMessage: z.string().max(120).optional(),
  unitPrice: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(50),
});

const createOrderSchema = z
  .object({
    customerName: z.string().min(2, "Please enter your full name."),
    customerPhone: z
      .string()
      .min(10, "Please enter a valid WhatsApp / mobile number."),
    customerEmail: z.string().email().optional().or(z.literal("")),
    fulfillmentType: z.enum(["DELIVERY", "PICKUP"]),
    deliveryAddress: z.string().max(300).optional(),
    deliveryDate: z.string().min(4, "Please choose a delivery or pickup date."),
    deliverySlot: z.string().min(3, "Please choose a preferred time slot."),
    specialNotes: z.string().max(400).optional(),
    items: z.array(orderItemSchema).min(1, "Your order box is empty."),
  })
  .refine(
    (data) =>
      data.fulfillmentType === "PICKUP" ||
      Boolean(data.deliveryAddress && data.deliveryAddress.trim().length >= 6),
    {
      message: "Please provide a delivery address for local delivery.",
      path: ["deliveryAddress"],
    }
  );

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;
    const orders = await listOrders({ status, search });
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const [order, settings] = await Promise.all([
      createOrder(parsed.data),
      getStoreSetting(),
    ]);

    const whatsapp = buildOrderWhatsAppPayload(
      order,
      settings.whatsappNumber,
      settings.storeName
    );

    return NextResponse.json(
      {
        order,
        whatsappUrl: whatsapp.url,
        whatsappMessage: whatsapp.message,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Could not place your order. Please try again." },
      { status: 500 }
    );
  }
}
