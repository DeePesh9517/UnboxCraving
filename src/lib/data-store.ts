import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import type { Prisma } from "@prisma/client";
import { getPrisma, isPostgresConfigured } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";
import {
  DEFAULT_STORE_SETTING,
  PLACEHOLDER_PRODUCTS,
  SAMPLE_CUSTOMERS,
  SAMPLE_INQUIRIES,
  SAMPLE_ORDERS_TEMPLATE,
} from "@/lib/seed-data";
import type {
  Customer,
  DashboardSummary,
  Inquiry,
  InquiryStatus,
  Order,
  OrderStatus,
  Product,
  ProductVariant,
  StoreSetting,
  VisitorLog,
} from "@/types";

interface LocalAdminRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalDatabaseSchema {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  inquiries: Inquiry[];
  visitors: VisitorLog[];
  admins: LocalAdminRecord[];
  storeSetting: StoreSetting;
}

const LOCAL_DB_PATH =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "unbox-cravings-db.json")
    : path.join(process.cwd(), "data", "local-db.json");

const globalForLocalDb = globalThis as unknown as {
  __ucLocalDb: LocalDatabaseSchema | undefined;
};

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || raw.trim();
}

export function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `UC-${yy}${mm}${dd}-${rand}`;
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `item-${Date.now()}`
  );
}

function getDefaultAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@unboxcraving.com").toLowerCase().trim(),
    password: process.env.ADMIN_PASSWORD || "UnboxAdmin123!",
    name: "Meenu's Kitchen Admin",
  };
}

function buildInitialLocalDb(): LocalDatabaseSchema {
  const now = new Date().toISOString();
  const creds = getDefaultAdminCredentials();

  const products: Product[] = PLACEHOLDER_PRODUCTS.map((p) => ({
    ...p,
    id: makeId("prod"),
    createdAt: now,
    updatedAt: now,
  }));

  const customers: Customer[] = SAMPLE_CUSTOMERS.map((c) => ({
    ...c,
    id: makeId("cust"),
    createdAt: now,
    updatedAt: now,
  }));

  const customerByPhone = new Map(customers.map((c) => [c.phone, c]));

  const orders: Order[] = SAMPLE_ORDERS_TEMPLATE.map((o, idx) => {
    const orderId = makeId("ord");
    const cust = customerByPhone.get(o.customerPhone);
    const createdAt = new Date(Date.now() - (idx + 1) * 3600000 * 5).toISOString();
    return {
      id: orderId,
      orderCode: o.orderCode,
      customerId: cust?.id || makeId("cust"),
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      customerEmail: o.customerEmail,
      fulfillmentType: o.fulfillmentType,
      deliveryAddress: o.deliveryAddress,
      deliveryDate: o.deliveryDate,
      deliverySlot: o.deliverySlot,
      specialNotes: o.specialNotes,
      subtotal: o.subtotal,
      deliveryFee: o.deliveryFee,
      totalAmount: o.totalAmount,
      status: o.status,
      whatsappSent: true,
      adminNotes: "",
      items: o.items.map((it) => ({
        id: makeId("oitm"),
        orderId,
        productId: products.find((p) => p.name === it.productName)?.id || null,
        ...it,
      })),
      createdAt,
      updatedAt: createdAt,
    };
  });

  const inquiries: Inquiry[] = SAMPLE_INQUIRIES.map((inq) => ({
    ...inq,
    id: makeId("inq"),
    customerId: null,
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  }));

  const visitors: VisitorLog[] = [
    {
      id: makeId("vis"),
      sessionId: "seed-session-mobile-1",
      path: "/",
      deviceType: "Mobile",
      browser: "Safari",
      referrer: "https://instagram.com",
      screenSize: "390x844",
      userAgent: "Seed Demo Visit",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: makeId("vis"),
      sessionId: "seed-session-desktop-1",
      path: "/",
      deviceType: "Desktop",
      browser: "Chrome",
      referrer: "Direct",
      screenSize: "1440x900",
      userAgent: "Seed Demo Visit",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ];

  return {
    products,
    customers,
    orders,
    inquiries,
    visitors,
    admins: [
      {
        id: makeId("adm"),
        email: creds.email,
        name: creds.name,
        passwordHash: hashPassword(creds.password),
        role: "OWNER",
        createdAt: now,
        updatedAt: now,
      },
    ],
    storeSetting: {
      ...DEFAULT_STORE_SETTING,
      updatedAt: now,
    },
  };
}

function readLocalDb(): LocalDatabaseSchema {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as LocalDatabaseSchema;
      if (parsed.storeSetting && Array.isArray(parsed.products)) {
        globalForLocalDb.__ucLocalDb = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall through to memory/initial seed
  }

  if (globalForLocalDb.__ucLocalDb) {
    return globalForLocalDb.__ucLocalDb;
  }

  const initial = buildInitialLocalDb();
  globalForLocalDb.__ucLocalDb = initial;
  writeLocalDb(initial);
  return initial;
}

function writeLocalDb(data: LocalDatabaseSchema): void {
  globalForLocalDb.__ucLocalDb = data;
  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.warn("Local DB file write skipped (using in-memory store):", err);
  }
}

let pgBootstrapped = false;

async function ensurePostgresBootstrapped() {
  if (pgBootstrapped || !isPostgresConfigured()) return;
  const prisma = getPrisma();

  const existingSetting = await prisma.storeSetting.findUnique({
    where: { id: "default" },
  });
  if (!existingSetting) {
    await prisma.storeSetting.create({
      data: {
        id: "default",
        storeName: DEFAULT_STORE_SETTING.storeName,
        tagline: DEFAULT_STORE_SETTING.tagline,
        logoUrl: DEFAULT_STORE_SETTING.logoUrl || null,
        whatsappNumber: DEFAULT_STORE_SETTING.whatsappNumber,
        instagramHandle: DEFAULT_STORE_SETTING.instagramHandle,
        announcementText: DEFAULT_STORE_SETTING.announcementText,
        storeAddress: DEFAULT_STORE_SETTING.storeAddress,
        storeHours: DEFAULT_STORE_SETTING.storeHours,
        deliveryFee: DEFAULT_STORE_SETTING.deliveryFee,
        freeDeliveryAbove: DEFAULT_STORE_SETTING.freeDeliveryAbove,
      },
    });
  }

  const adminCount = await prisma.adminUser.count();
  if (adminCount === 0) {
    const creds = getDefaultAdminCredentials();
    await prisma.adminUser.create({
      data: {
        email: creds.email,
        name: creds.name,
        passwordHash: hashPassword(creds.password),
        role: "OWNER",
      },
    });
  }

  const productCount = await prisma.product.count();
  if (productCount === 0) {
    for (const p of PLACEHOLDER_PRODUCTS) {
      await prisma.product.create({
        data: {
          slug: p.slug,
          name: p.name,
          category: p.category,
          description: p.description,
          shortTag: p.shortTag || null,
          basePrice: p.basePrice,
          imageUrl: p.imageUrl,
          egglessAvailable: p.egglessAvailable,
          eggAvailable: p.eggAvailable,
          customMessageAllowed: p.customMessageAllowed,
          variants: p.variants as unknown as Prisma.InputJsonValue,
          flavors: p.flavors as unknown as Prisma.InputJsonValue,
          isFeatured: p.isFeatured,
          isAvailable: p.isAvailable,
          sortOrder: p.sortOrder,
        },
      });
    }
  }

  pgBootstrapped = true;
}

function serializePrismaProduct(p: {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  shortTag: string | null;
  basePrice: number;
  imageUrl: string;
  egglessAvailable: boolean;
  eggAvailable: boolean;
  customMessageAllowed: boolean;
  variants: Prisma.JsonValue;
  flavors: Prisma.JsonValue;
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): Product {
  return {
    ...p,
    variants: Array.isArray(p.variants)
      ? (p.variants as unknown as ProductVariant[])
      : [],
    flavors: Array.isArray(p.flavors) ? (p.flavors as unknown as string[]) : [],
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function getStorageMode(): "postgresql" | "local-dev" {
  return isPostgresConfigured() ? "postgresql" : "local-dev";
}

// ============================================================================
// STORE SETTINGS
// ============================================================================

export async function getStoreSetting(): Promise<StoreSetting> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const s = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    if (s) {
      return {
        ...s,
        whatsappNumber:
          s.whatsappNumber === "919876543210"
            ? DEFAULT_STORE_SETTING.whatsappNumber
            : s.whatsappNumber,
        instagramHandle:
          s.instagramHandle === "@unboxcraving" ||
          s.instagramHandle === "@unboxcravings"
            ? DEFAULT_STORE_SETTING.instagramHandle
            : s.instagramHandle,
        updatedAt: s.updatedAt.toISOString(),
      };
    }
    return { ...DEFAULT_STORE_SETTING, updatedAt: new Date().toISOString() };
  }
  const db = readLocalDb();
  return db.storeSetting;
}

export async function updateStoreSetting(
  input: Partial<Omit<StoreSetting, "id" | "updatedAt">>
): Promise<StoreSetting> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const updated = await prisma.storeSetting.upsert({
      where: { id: "default" },
      create: {
        ...DEFAULT_STORE_SETTING,
        ...input,
        id: "default",
      },
      update: {
        ...input,
      },
    });
    return { ...updated, updatedAt: updated.updatedAt.toISOString() };
  }
  const db = readLocalDb();
  db.storeSetting = {
    ...db.storeSetting,
    ...input,
    id: "default",
    updatedAt: new Date().toISOString(),
  };
  writeLocalDb(db);
  return db.storeSetting;
}

// ============================================================================
// PRODUCTS
// ============================================================================

export async function listProducts(opts?: {
  includeUnavailable?: boolean;
  category?: string;
}): Promise<Product[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const rows = await prisma.product.findMany({
      where: {
        ...(opts?.includeUnavailable ? {} : { isAvailable: true }),
        ...(opts?.category && opts.category !== "All"
          ? { category: opts.category }
          : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(serializePrismaProduct);
  }

  const db = readLocalDb();
  return db.products
    .filter((p) => (opts?.includeUnavailable ? true : p.isAvailable))
    .filter((p) =>
      opts?.category && opts.category !== "All" ? p.category === opts.category : true
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export interface ProductInput {
  name: string;
  category: string;
  description: string;
  shortTag?: string | null;
  basePrice: number;
  imageUrl: string;
  egglessAvailable: boolean;
  eggAvailable: boolean;
  customMessageAllowed: boolean;
  variants: ProductVariant[];
  flavors: string[];
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder?: number;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const baseSlug = slugify(input.name);
  const uniqueSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const count = await prisma.product.count();
    const created = await prisma.product.create({
      data: {
        slug: uniqueSlug,
        name: input.name,
        category: input.category,
        description: input.description,
        shortTag: input.shortTag || null,
        basePrice: input.basePrice,
        imageUrl: input.imageUrl,
        egglessAvailable: input.egglessAvailable,
        eggAvailable: input.eggAvailable,
        customMessageAllowed: input.customMessageAllowed,
        variants: input.variants as unknown as Prisma.InputJsonValue,
        flavors: input.flavors as unknown as Prisma.InputJsonValue,
        isFeatured: input.isFeatured,
        isAvailable: input.isAvailable,
        sortOrder: input.sortOrder ?? count + 1,
      },
    });
    return serializePrismaProduct(created);
  }

  const db = readLocalDb();
  const now = new Date().toISOString();
  const product: Product = {
    id: makeId("prod"),
    slug: uniqueSlug,
    name: input.name,
    category: input.category,
    description: input.description,
    shortTag: input.shortTag || null,
    basePrice: input.basePrice,
    imageUrl: input.imageUrl,
    egglessAvailable: input.egglessAvailable,
    eggAvailable: input.eggAvailable,
    customMessageAllowed: input.customMessageAllowed,
    variants: input.variants,
    flavors: input.flavors,
    isFeatured: input.isFeatured,
    isAvailable: input.isAvailable,
    sortOrder: input.sortOrder ?? db.products.length + 1,
    createdAt: now,
    updatedAt: now,
  };
  db.products.push(product);
  writeLocalDb(db);
  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<Product | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return null;
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.shortTag !== undefined ? { shortTag: input.shortTag } : {}),
        ...(input.basePrice !== undefined ? { basePrice: input.basePrice } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
        ...(input.egglessAvailable !== undefined
          ? { egglessAvailable: input.egglessAvailable }
          : {}),
        ...(input.eggAvailable !== undefined ? { eggAvailable: input.eggAvailable } : {}),
        ...(input.customMessageAllowed !== undefined
          ? { customMessageAllowed: input.customMessageAllowed }
          : {}),
        ...(input.variants !== undefined
          ? { variants: input.variants as unknown as Prisma.InputJsonValue }
          : {}),
        ...(input.flavors !== undefined
          ? { flavors: input.flavors as unknown as Prisma.InputJsonValue }
          : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.isAvailable !== undefined ? { isAvailable: input.isAvailable } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      },
    });
    return serializePrismaProduct(updated);
  }

  const db = readLocalDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.products[idx] = {
    ...db.products[idx],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  writeLocalDb(db);
  return db.products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return false;
    await prisma.product.delete({ where: { id } });
    return true;
  }

  const db = readLocalDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// ORDERS & CUSTOMERS
// ============================================================================

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentType: "DELIVERY" | "PICKUP";
  deliveryAddress?: string;
  deliveryDate: string;
  deliverySlot: string;
  specialNotes?: string;
  items: Array<{
    productId?: string;
    productName: string;
    variantLabel: string;
    dietary: string;
    flavor?: string;
    cakeMessage?: string;
    unitPrice: number;
    quantity: number;
  }>;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const settings = await getStoreSetting();
  const normalizedPhone = normalizePhone(input.customerPhone);
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const deliveryFee =
    input.fulfillmentType === "PICKUP" || subtotal >= settings.freeDeliveryAbove
      ? 0
      : settings.deliveryFee;
  const totalAmount = subtotal + deliveryFee;
  const orderCode = generateOrderCode();

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const customer = await prisma.customer.upsert({
      where: { phone: normalizedPhone },
      create: {
        name: input.customerName.trim(),
        phone: normalizedPhone,
        email: input.customerEmail?.trim() || null,
        address: input.deliveryAddress?.trim() || null,
        totalOrders: 1,
        totalSpent: totalAmount,
        lastOrderAt: new Date(),
      },
      update: {
        name: input.customerName.trim(),
        ...(input.customerEmail?.trim() ? { email: input.customerEmail.trim() } : {}),
        ...(input.deliveryAddress?.trim()
          ? { address: input.deliveryAddress.trim() }
          : {}),
        totalOrders: { increment: 1 },
        totalSpent: { increment: totalAmount },
        lastOrderAt: new Date(),
      },
    });

    const created = await prisma.order.create({
      data: {
        orderCode,
        customerId: customer.id,
        customerName: input.customerName.trim(),
        customerPhone: normalizedPhone,
        customerEmail: input.customerEmail?.trim() || null,
        fulfillmentType: input.fulfillmentType,
        deliveryAddress: input.deliveryAddress?.trim() || null,
        deliveryDate: input.deliveryDate,
        deliverySlot: input.deliverySlot,
        specialNotes: input.specialNotes?.trim() || null,
        subtotal,
        deliveryFee,
        totalAmount,
        status: "PENDING_CONFIRMATION",
        whatsappSent: true,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId || null,
            productName: item.productName,
            variantLabel: item.variantLabel,
            dietary: item.dietary,
            flavor: item.flavor || null,
            cakeMessage: item.cakeMessage?.trim() || null,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.unitPrice * item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    return {
      ...created,
      fulfillmentType: created.fulfillmentType as "DELIVERY" | "PICKUP",
      status: created.status as OrderStatus,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  const db = readLocalDb();
  const now = new Date().toISOString();

  let customer = db.customers.find((c) => c.phone === normalizedPhone);
  if (!customer) {
    customer = {
      id: makeId("cust"),
      name: input.customerName.trim(),
      phone: normalizedPhone,
      email: input.customerEmail?.trim() || null,
      address: input.deliveryAddress?.trim() || null,
      notes: "",
      totalOrders: 1,
      totalSpent: totalAmount,
      lastOrderAt: now,
      createdAt: now,
      updatedAt: now,
    };
    db.customers.unshift(customer);
  } else {
    customer.name = input.customerName.trim();
    if (input.customerEmail?.trim()) customer.email = input.customerEmail.trim();
    if (input.deliveryAddress?.trim()) customer.address = input.deliveryAddress.trim();
    customer.totalOrders += 1;
    customer.totalSpent += totalAmount;
    customer.lastOrderAt = now;
    customer.updatedAt = now;
  }

  const orderId = makeId("ord");
  const order: Order = {
    id: orderId,
    orderCode,
    customerId: customer.id,
    customerName: input.customerName.trim(),
    customerPhone: normalizedPhone,
    customerEmail: input.customerEmail?.trim() || null,
    fulfillmentType: input.fulfillmentType,
    deliveryAddress: input.deliveryAddress?.trim() || null,
    deliveryDate: input.deliveryDate,
    deliverySlot: input.deliverySlot,
    specialNotes: input.specialNotes?.trim() || null,
    subtotal,
    deliveryFee,
    totalAmount,
    status: "PENDING_CONFIRMATION",
    whatsappSent: true,
    adminNotes: "",
    items: input.items.map((item) => ({
      id: makeId("oitm"),
      orderId,
      productId: item.productId || null,
      productName: item.productName,
      variantLabel: item.variantLabel,
      dietary: item.dietary,
      flavor: item.flavor || null,
      cakeMessage: item.cakeMessage?.trim() || null,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.unitPrice * item.quantity,
    })),
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(order);
  writeLocalDb(db);
  return order;
}

export async function listOrders(opts?: {
  status?: string;
  search?: string;
}): Promise<Order[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const search = opts?.search?.trim();
    const rows = await prisma.order.findMany({
      where: {
        ...(opts?.status && opts.status !== "ALL" ? { status: opts.status } : {}),
        ...(search
          ? {
              OR: [
                { orderCode: { contains: search, mode: "insensitive" } },
                { customerName: { contains: search, mode: "insensitive" } },
                { customerPhone: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      ...r,
      fulfillmentType: r.fulfillmentType as "DELIVERY" | "PICKUP",
      status: r.status as OrderStatus,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  const db = readLocalDb();
  const q = opts?.search?.trim().toLowerCase() || "";
  return db.orders
    .filter((o) =>
      opts?.status && opts.status !== "ALL" ? o.status === opts.status : true
    )
    .filter((o) =>
      q
        ? o.orderCode.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function lookupOrder(
  orderCode: string,
  phone: string
): Promise<Order | null> {
  const code = orderCode.trim().toUpperCase();
  const normPhone = normalizePhone(phone);
  const last10 = normPhone.slice(-10);

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const order = await prisma.order.findFirst({
      where: {
        orderCode: { equals: code, mode: "insensitive" },
        customerPhone: { endsWith: last10 },
      },
      include: { items: true },
    });
    if (!order) return null;
    return {
      ...order,
      fulfillmentType: order.fulfillmentType as "DELIVERY" | "PICKUP",
      status: order.status as OrderStatus,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    };
  }

  const db = readLocalDb();
  const found = db.orders.find(
    (o) =>
      o.orderCode.toUpperCase() === code &&
      o.customerPhone.replace(/\D/g, "").endsWith(last10)
  );
  return found || null;
}

export async function updateOrder(
  id: string,
  input: { status?: OrderStatus; adminNotes?: string }
): Promise<Order | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;
    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.adminNotes !== undefined ? { adminNotes: input.adminNotes } : {}),
      },
      include: { items: true },
    });
    return {
      ...updated,
      fulfillmentType: updated.fulfillmentType as "DELIVERY" | "PICKUP",
      status: updated.status as OrderStatus,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  const db = readLocalDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  db.orders[idx] = {
    ...db.orders[idx],
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.adminNotes !== undefined ? { adminNotes: input.adminNotes } : {}),
    updatedAt: new Date().toISOString(),
  };
  writeLocalDb(db);
  return db.orders[idx];
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return false;
    await prisma.order.delete({ where: { id } });
    return true;
  }

  const db = readLocalDb();
  const before = db.orders.length;
  db.orders = db.orders.filter((o) => o.id !== id);
  if (db.orders.length === before) return false;
  writeLocalDb(db);
  return true;
}

export async function listCustomers(search?: string): Promise<Customer[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const q = search?.trim();
    const rows = await prisma.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map((c) => ({
      ...c,
      lastOrderAt: c.lastOrderAt?.toISOString() || null,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));
  }

  const db = readLocalDb();
  const q = search?.trim().toLowerCase() || "";
  return db.customers
    .filter((c) =>
      q
        ? c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// ============================================================================
// CUSTOM CAKE INQUIRIES
// ============================================================================

export interface CreateInquiryInput {
  name: string;
  phone: string;
  email?: string;
  occasion: string;
  eventDate?: string;
  servings?: string;
  flavorPreference?: string;
  dietary?: string;
  budget?: string;
  message: string;
}

export async function createInquiry(input: CreateInquiryInput): Promise<Inquiry> {
  const normalizedPhone = normalizePhone(input.phone);

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const customer = await prisma.customer.upsert({
      where: { phone: normalizedPhone },
      create: {
        name: input.name.trim(),
        phone: normalizedPhone,
        email: input.email?.trim() || null,
      },
      update: {
        name: input.name.trim(),
        ...(input.email?.trim() ? { email: input.email.trim() } : {}),
      },
    });

    const created = await prisma.inquiry.create({
      data: {
        customerId: customer.id,
        name: input.name.trim(),
        phone: normalizedPhone,
        email: input.email?.trim() || null,
        occasion: input.occasion.trim(),
        eventDate: input.eventDate?.trim() || null,
        servings: input.servings?.trim() || null,
        flavorPreference: input.flavorPreference?.trim() || null,
        dietary: input.dietary || "Eggless",
        budget: input.budget?.trim() || null,
        message: input.message.trim(),
        status: "NEW",
      },
    });
    return {
      ...created,
      status: created.status as InquiryStatus,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const db = readLocalDb();
  const now = new Date().toISOString();

  let customer = db.customers.find((c) => c.phone === normalizedPhone);
  if (!customer) {
    customer = {
      id: makeId("cust"),
      name: input.name.trim(),
      phone: normalizedPhone,
      email: input.email?.trim() || null,
      address: null,
      notes: `Custom inquiry: ${input.occasion}`,
      totalOrders: 0,
      totalSpent: 0,
      lastOrderAt: null,
      createdAt: now,
      updatedAt: now,
    };
    db.customers.unshift(customer);
  }

  const inquiry: Inquiry = {
    id: makeId("inq"),
    customerId: customer.id,
    name: input.name.trim(),
    phone: normalizedPhone,
    email: input.email?.trim() || null,
    occasion: input.occasion.trim(),
    eventDate: input.eventDate?.trim() || null,
    servings: input.servings?.trim() || null,
    flavorPreference: input.flavorPreference?.trim() || null,
    dietary: input.dietary || "Eggless",
    budget: input.budget?.trim() || null,
    message: input.message.trim(),
    status: "NEW",
    createdAt: now,
  };
  db.inquiries.unshift(inquiry);
  writeLocalDb(db);
  return inquiry;
}

export async function listInquiries(): Promise<Inquiry[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const rows = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      ...r,
      status: r.status as InquiryStatus,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const db = readLocalDb();
  return [...db.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<Inquiry | null> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const existing = await prisma.inquiry.findUnique({ where: { id } });
    if (!existing) return null;
    const updated = await prisma.inquiry.update({
      where: { id },
      data: { status },
    });
    return {
      ...updated,
      status: updated.status as InquiryStatus,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  const db = readLocalDb();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.inquiries[idx].status = status;
  writeLocalDb(db);
  return db.inquiries[idx];
}

// ============================================================================
// VISITOR ANALYTICS LOGS
// ============================================================================

export interface RecordVisitorInput {
  sessionId: string;
  path: string;
  deviceType: "Mobile" | "Tablet" | "Desktop";
  browser: string;
  referrer?: string;
  screenSize?: string;
  userAgent?: string;
}

export async function recordVisitorLog(input: RecordVisitorInput): Promise<void> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    await prisma.visitorLog.create({
      data: {
        sessionId: input.sessionId.slice(0, 80),
        path: input.path.slice(0, 120),
        deviceType: input.deviceType,
        browser: input.browser.slice(0, 60),
        referrer: input.referrer?.slice(0, 200) || "Direct",
        screenSize: input.screenSize?.slice(0, 40) || null,
        userAgent: input.userAgent?.slice(0, 250) || null,
      },
    });
    return;
  }

  const db = readLocalDb();
  db.visitors.unshift({
    id: makeId("vis"),
    sessionId: input.sessionId.slice(0, 80),
    path: input.path.slice(0, 120),
    deviceType: input.deviceType,
    browser: input.browser.slice(0, 60),
    referrer: input.referrer?.slice(0, 200) || "Direct",
    screenSize: input.screenSize?.slice(0, 40) || null,
    userAgent: input.userAgent?.slice(0, 250) || null,
    createdAt: new Date().toISOString(),
  });
  // Keep local dev JSON compact
  if (db.visitors.length > 500) {
    db.visitors = db.visitors.slice(0, 500);
  }
  writeLocalDb(db);
}

export async function listVisitorLogs(limit = 100): Promise<VisitorLog[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const rows = await prisma.visitorLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((r) => ({
      ...r,
      deviceType: (r.deviceType as VisitorLog["deviceType"]) || "Desktop",
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const db = readLocalDb();
  return db.visitors.slice(0, limit);
}

// ============================================================================
// ADMIN AUTH
// ============================================================================

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ id: string; email: string; name: string; role: string } | null> {
  const normalizedEmail = email.toLowerCase().trim();

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });
    if (!admin) return null;
    if (!verifyPassword(password, admin.passwordHash)) return null;
    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  }

  const db = readLocalDb();
  const admin = db.admins.find((a) => a.email.toLowerCase() === normalizedEmail);
  if (!admin) return null;
  if (!verifyPassword(password, admin.passwordHash)) return null;
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
}

export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters." };
  }

  if (isPostgresConfigured()) {
    await ensurePostgresBootstrapped();
    const prisma = getPrisma();
    const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });
    if (!admin) return { ok: false, error: "Admin account not found." };
    if (!verifyPassword(currentPassword, admin.passwordHash)) {
      return { ok: false, error: "Current password is incorrect." };
    }
    await prisma.adminUser.update({
      where: { id: adminId },
      data: { passwordHash: hashPassword(newPassword) },
    });
    return { ok: true };
  }

  const db = readLocalDb();
  const admin = db.admins.find((a) => a.id === adminId);
  if (!admin) return { ok: false, error: "Admin account not found." };
  if (!verifyPassword(currentPassword, admin.passwordHash)) {
    return { ok: false, error: "Current password is incorrect." };
  }
  admin.passwordHash = hashPassword(newPassword);
  admin.updatedAt = new Date().toISOString();
  writeLocalDb(db);
  return { ok: true };
}

// ============================================================================
// DASHBOARD ANALYTICS SUMMARY
// ============================================================================

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [products, orders, customers, inquiries, visitors] = await Promise.all([
    listProducts({ includeUnavailable: true }),
    listOrders(),
    listCustomers(),
    listInquiries(),
    listVisitorLogs(500),
  ]);

  const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING_CONFIRMATION"
  ).length;
  const confirmedOrders = orders.filter(
    (o) =>
      o.status === "CONFIRMED" ||
      o.status === "BAKING" ||
      o.status === "OUT_FOR_DELIVERY"
  ).length;
  const completedOrders = orders.filter((o) => o.status === "COMPLETED").length;

  const uniqueSessions = new Set(visitors.map((v) => v.sessionId)).size;
  const mobileVisits = visitors.filter((v) => v.deviceType === "Mobile").length;
  const desktopVisits = visitors.filter((v) => v.deviceType === "Desktop").length;
  const tabletVisits = visitors.filter((v) => v.deviceType === "Tablet").length;

  const pageCounts = new Map<string, number>();
  for (const v of visitors) {
    pageCounts.set(v.path, (pageCounts.get(v.path) || 0) + 1);
  }
  const topPages = Array.from(pageCounts.entries())
    .map(([pagePath, count]) => ({ path: pagePath, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    storageMode: getStorageMode(),
    metrics: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      confirmedOrders,
      completedOrders,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isAvailable).length,
      totalCustomers: customers.length,
      newInquiries: inquiries.filter((i) => i.status === "NEW").length,
      totalVisits: visitors.length,
      uniqueSessions,
      mobileVisits,
      desktopVisits,
      tabletVisits,
    },
    recentOrders: orders.slice(0, 8),
    topPages,
  };
}
