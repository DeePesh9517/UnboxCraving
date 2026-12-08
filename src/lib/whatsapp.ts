import type { Order, Inquiry } from "@/types";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function sanitizePhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildOrderWhatsAppPayload(
  order: Order,
  businessWhatsAppNumber: string,
  storeName = "Unbox Cravings - by Meenu's Kitchen"
): { url: string; message: string } {
  const itemsBlock = order.items
    .map((item, idx) => {
      const details = [
        item.variantLabel,
        "100% Eggless",
        item.flavor ? `Flavor: ${item.flavor}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      const noteLine = item.cakeMessage
        ? `\n   Cake Message: "${item.cakeMessage}"`
        : "";
      return `${idx + 1}. *${item.productName}* x ${item.quantity} — ${formatINR(item.lineTotal)}\n   (${details})${noteLine}`;
    })
    .join("\n\n");

  const fulfillmentLine =
    order.fulfillmentType === "DELIVERY"
      ? `Delivery Address: ${order.deliveryAddress || "To be shared"}`
      : `Fulfillment: Store Pickup`;

  const lines = [
    `Hello *${storeName}*! I'd like to confirm my bakery order:`,
    ``,
    `*Order ID:* ${order.orderCode}`,
    `*Customer:* ${order.customerName}`,
    `*Phone:* ${order.customerPhone}`,
    order.customerEmail ? `*Email:* ${order.customerEmail}` : null,
    `*${order.fulfillmentType === "DELIVERY" ? "Delivery" : "Pickup"} Date:* ${order.deliveryDate}`,
    `*Time Slot:* ${order.deliverySlot}`,
    fulfillmentLine,
    ``,
    `*Order Items:*`,
    itemsBlock,
    ``,
    `Subtotal: ${formatINR(order.subtotal)}`,
    `Delivery Fee: ${order.deliveryFee === 0 ? "FREE" : formatINR(order.deliveryFee)}`,
    `*Grand Total: ${formatINR(order.totalAmount)}*`,
    order.specialNotes ? `\n*Special Notes:* ${order.specialNotes}` : null,
    ``,
    `Please confirm availability and share the next steps. Thank you!`,
  ].filter((line) => line !== null);

  const message = lines.join("\n");
  const phone = sanitizePhoneForWhatsApp(businessWhatsAppNumber);
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  return { url, message };
}

export function buildAdminFollowUpWhatsAppUrl(
  order: Order,
  storeName = "Unbox Cravings - by Meenu's Kitchen"
): string {
  const customerPhone = sanitizePhoneForWhatsApp(order.customerPhone);
  const statusHint: Record<Order["status"], string> = {
    PENDING_CONFIRMATION:
      "we've received your order and would love to confirm it!",
    CONFIRMED: "your order is confirmed and scheduled with our bakers!",
    BAKING: "great news — our bakers are freshly preparing your order right now!",
    OUT_FOR_DELIVERY: "your order is out for delivery and on its way to you!",
    COMPLETED: "thank you for ordering with us! We hope you loved every bite!",
    CANCELLED: "reaching out regarding your recent order update.",
  };

  const msg = [
    `Hi ${order.customerName}!`,
    `This is *${storeName}* following up on your order *${order.orderCode}* (${formatINR(order.totalAmount)}) for ${order.deliveryDate} (${order.deliverySlot}).`,
    ``,
    `Update: ${statusHint[order.status]}`,
    ``,
    `Let us know if you need any changes!`,
  ].join("\n");

  return `https://wa.me/${customerPhone}?text=${encodeURIComponent(msg)}`;
}

export function buildCustomInquiryWhatsAppUrl(
  inquiry: Inquiry,
  businessWhatsAppNumber: string,
  storeName = "Unbox Cravings - by Meenu's Kitchen"
): string {
  const phone = sanitizePhoneForWhatsApp(businessWhatsAppNumber);
  const msg = [
    `Hi *${storeName}*! I just submitted a Custom Cake Inquiry:`,
    ``,
    `*Name:* ${inquiry.name}`,
    `*Phone:* ${inquiry.phone}`,
    `*Occasion:* ${inquiry.occasion}`,
    inquiry.eventDate ? `*Event Date:* ${inquiry.eventDate}` : null,
    inquiry.servings ? `*Servings:* ${inquiry.servings}` : null,
    inquiry.flavorPreference ? `*Flavor:* ${inquiry.flavorPreference}` : null,
    `*Dietary:* ${inquiry.dietary}`,
    inquiry.budget ? `*Budget:* ${inquiry.budget}` : null,
    `*Details:* ${inquiry.message}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
