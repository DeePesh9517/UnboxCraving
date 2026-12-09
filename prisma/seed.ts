import { PrismaClient, type Prisma } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_SETTING,
  PLACEHOLDER_PRODUCTS,
  SAMPLE_CUSTOMERS,
  SAMPLE_INQUIRIES,
  SAMPLE_ORDERS_TEMPLATE,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Unbox Cravings - by Meenu's Kitchen PostgreSQL database...");

  await prisma.storeSetting.upsert({
    where: { id: "default" },
    create: {
      ...DEFAULT_STORE_SETTING,
      logoUrl: DEFAULT_STORE_SETTING.logoUrl || null,
    },
    update: {},
  });

  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@unboxcraving.com"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "UnboxAdmin123!";

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      name: "Meenu's Kitchen Admin",
      passwordHash: hashPassword(adminPassword),
      role: "OWNER",
    },
    update: {},
  });

  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name: cat.name },
      create: {
        name: cat.name,
        slug: cat.slug,
        colorFrom: cat.colorFrom,
        colorTo: cat.colorTo,
        isActive: cat.isActive,
        sortOrder: cat.sortOrder,
      },
      update: {},
    });
  }

  for (const product of PLACEHOLDER_PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      create: {
        slug: product.slug,
        name: product.name,
        category: product.category,
        description: product.description,
        shortTag: product.shortTag || null,
        basePrice: product.basePrice,
        imageUrl: product.imageUrl,
        egglessAvailable: product.egglessAvailable,
        eggAvailable: product.eggAvailable,
        customMessageAllowed: product.customMessageAllowed,
        variants: product.variants as unknown as Prisma.InputJsonValue,
        flavors: product.flavors as unknown as Prisma.InputJsonValue,
        isFeatured: product.isFeatured,
        isAvailable: product.isAvailable,
        sortOrder: product.sortOrder,
      },
      update: {},
    });
  }

  for (const customer of SAMPLE_CUSTOMERS) {
    await prisma.customer.upsert({
      where: { phone: customer.phone },
      create: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email || null,
        address: customer.address || null,
        notes: customer.notes || null,
        totalOrders: customer.totalOrders,
        totalSpent: customer.totalSpent,
        lastOrderAt: customer.lastOrderAt ? new Date(customer.lastOrderAt) : null,
      },
      update: {},
    });
  }

  for (const order of SAMPLE_ORDERS_TEMPLATE) {
    const existing = await prisma.order.findUnique({
      where: { orderCode: order.orderCode },
    });
    if (!existing) {
      const cust = await prisma.customer.findUnique({
        where: { phone: order.customerPhone },
      });
      if (cust) {
        await prisma.order.create({
          data: {
            orderCode: order.orderCode,
            customerId: cust.id,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            customerEmail: order.customerEmail,
            fulfillmentType: order.fulfillmentType,
            deliveryAddress: order.deliveryAddress || null,
            deliveryDate: order.deliveryDate,
            deliverySlot: order.deliverySlot,
            specialNotes: order.specialNotes || null,
            subtotal: order.subtotal,
            deliveryFee: order.deliveryFee,
            totalAmount: order.totalAmount,
            status: order.status,
            whatsappSent: true,
            items: {
              create: order.items,
            },
          },
        });
      }
    }
  }

  const inquiryCount = await prisma.inquiry.count();
  if (inquiryCount === 0) {
    for (const inq of SAMPLE_INQUIRIES) {
      await prisma.inquiry.create({
        data: {
          ...inq,
        },
      });
    }
  }

  console.log("Seed complete!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
