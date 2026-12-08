import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/data-store";

const variantSchema = z.object({
  label: z.string().min(1),
  weight: z.string().min(1),
  price: z.coerce.number().int().positive(),
});

const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  category: z.string().min(2),
  description: z.string().min(5, "Description is required"),
  shortTag: z.string().max(32).optional().nullable(),
  basePrice: z.coerce.number().int().positive(),
  imageUrl: z.string().min(1),
  egglessAvailable: z.boolean().default(true),
  eggAvailable: z.boolean().default(true),
  customMessageAllowed: z.boolean().default(true),
  variants: z.array(variantSchema).min(1, "Add at least one size/weight option"),
  flavors: z.array(z.string().min(1)).default([]),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";
    const category = searchParams.get("category") || undefined;

    if (includeAll) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const products = await listProducts({
      includeUnavailable: includeAll,
      category,
    });
    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const product = await createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
