"use client";

import React, { useMemo, useState } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Truck,
  Store,
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import { DELIVERY_SLOTS, type CartItem, type Order, type StoreSetting } from "@/types";
import { formatINR } from "@/lib/whatsapp";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSetting;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

type DrawerStep = "cart" | "checkout" | "confirmed";

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

function getTodayIso(): string {
  return new Date().toISOString().split("T")[0];
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>("cart");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"DELIVERY" | "PICKUP">(
    "DELIVERY"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowIso);
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[1]);
  const [specialNotes, setSpecialNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [whatsappMessage, setWhatsappMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const deliveryFee =
    fulfillmentType === "PICKUP" || subtotal >= settings.freeDeliveryAbove
      ? 0
      : settings.deliveryFee;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, settings.freeDeliveryAbove - subtotal);
  const freeProgressPct = Math.min(
    100,
    settings.freeDeliveryAbove > 0
      ? Math.round((subtotal / settings.freeDeliveryAbove) * 100)
      : 100
  );

  if (!open) return null;

  const resetAndClose = () => {
    if (step === "confirmed") {
      setStep("cart");
      setConfirmedOrder(null);
      setWhatsappUrl("");
      setWhatsappMessage("");
    }
    setError("");
    onClose();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || customerPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter your name and a valid 10-digit WhatsApp number.");
      return;
    }
    if (fulfillmentType === "DELIVERY" && deliveryAddress.trim().length < 6) {
      setError("Please enter your complete delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail.trim() || undefined,
          fulfillmentType,
          deliveryAddress:
            fulfillmentType === "DELIVERY" ? deliveryAddress : undefined,
          deliveryDate,
          deliverySlot,
          specialNotes: specialNotes.trim() || undefined,
          items: items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            variantLabel: item.variantLabel,
            dietary: item.dietary,
            flavor: item.flavor,
            cakeMessage: item.cakeMessage || undefined,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place your order. Please check inputs.");
        setSubmitting(false);
        return;
      }

      setConfirmedOrder(data.order);
      setWhatsappUrl(data.whatsappUrl);
      setWhatsappMessage(data.whatsappMessage);
      onClearCart();
      setStep("confirmed");

      // Automatically launch WhatsApp with pre-written order text
      setTimeout(() => {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }, 650);
    } catch {
      setError("Network error while confirming order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2D1610]/55 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        className="relative flex h-full w-full max-w-lg flex-col bg-[#FFFBF5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-pink-100 bg-gradient-to-r from-[#FFF0F5] via-[#FFF8E6] to-[#EFFBF6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => {
                  setStep("cart");
                  setError("");
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#2D1610] shadow-sm hover:bg-pink-50"
                aria-label="Back to cart"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D1610] flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#FF3B74]" />
                {step === "cart" && "Your Craving Box"}
                {step === "checkout" && "Delivery & Confirm Order"}
                {step === "confirmed" && "Order Confirmed!"}
              </h2>
              <p className="text-xs text-[#6E4E44]">
                {step === "cart" && `${items.reduce((s, i) => s + i.quantity, 0)} treats selected`}
                {step === "checkout" && "Confirm details to send straight to WhatsApp"}
                {step === "confirmed" && "Redirecting to WhatsApp with your order details"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2D1610] shadow-sm hover:bg-[#FF3B74] hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* STEP 1: CART */}
          {step === "cart" && (
            <>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FFE0EC] to-[#FFF1C2] text-[#FF3B74] shadow-inner">
                    <ShoppingBag className="h-10 w-10" />
                  </div>
                  <h3 className="font-display mt-5 text-xl font-bold text-[#2D1610]">
                    Your Craving Box is empty!
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#6E4E44]">
                    Pick from our freshly baked celebration cakes, pastel bento cakes,
                    cupcakes, and fudgy brownies.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-6 rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF3B74]/25"
                  >
                    Explore Bakery Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free Delivery Meter */}
                  <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span>
                        {remainingForFree === 0
                          ? "Yay! You unlocked FREE Local Delivery!"
                          : `Add ${formatINR(remainingForFree)} more for FREE delivery`}
                      </span>
                      <span>{freeProgressPct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#14B884] to-[#34D399] transition-all duration-300"
                        style={{ width: `${freeProgressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.cartKey}
                        className="flex gap-3.5 rounded-2xl border border-pink-100 bg-white p-3 shadow-sm"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover bg-pink-50"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-sm font-bold text-[#2D1610] truncate">
                              {item.productName}
                            </h4>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartKey)}
                              className="text-stone-400 hover:text-rose-500 transition"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            <span className="rounded-md bg-orange-50 px-2 py-0.5 text-orange-800">
                              {item.variantLabel}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 ${
                                item.dietary === "Eggless"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {item.dietary}
                            </span>
                            {item.flavor && (
                              <span className="rounded-md bg-violet-50 px-2 py-0.5 text-violet-700">
                                {item.flavor}
                              </span>
                            )}
                          </div>

                          {item.cakeMessage && (
                            <p className="mt-1 text-xs italic text-[#FF3B74]">
                              Message: &ldquo;{item.cakeMessage}&rdquo;
                            </p>
                          )}

                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="font-display text-sm font-bold text-[#2D1610]">
                              {formatINR(item.unitPrice * item.quantity)}
                            </span>
                            <div className="flex items-center rounded-xl border border-pink-100 bg-[#FFFBF5]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, -1)}
                                className="p-1.5 hover:text-[#FF3B74]"
                                aria-label="Decrease"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, 1)}
                                className="p-1.5 hover:text-[#FF3B74]"
                                aria-label="Increase"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === "checkout" && (
            <form id="uc-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              {/* Fulfillment Toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                  How would you like your treats?
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("DELIVERY")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-bold transition ${
                      fulfillmentType === "DELIVERY"
                        ? "border-[#FF3B74] bg-[#FFF0F5] text-[#FF2E6B]"
                        : "border-orange-100 bg-white text-[#6E4E44]"
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    Home Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("PICKUP")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-bold transition ${
                      fulfillmentType === "PICKUP"
                        ? "border-[#14B884] bg-emerald-50 text-emerald-700"
                        : "border-orange-100 bg-white text-[#6E4E44]"
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    Store Pickup (Free)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                />
              </div>

              {fulfillmentType === "DELIVERY" ? (
                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Flat/House no., street, landmark, area & pincode"
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                  <span className="font-bold block">Store Pickup:</span>
                  {settings.storeAddress?.trim()
                    ? `${settings.storeAddress} (${settings.storeHours})`
                    : `Exact pickup location will be shared on WhatsApp after confirmation (${settings.storeHours})`}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    Preferred Date *
                  </label>
                  <input
                    required
                    type="date"
                    min={getTodayIso()}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    Preferred Time Slot *
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                  Special Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Allergies, candle request, call on arrival, etc."
                  className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                />
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-[#E8FFF3] to-[#F0F9FF] border border-emerald-200 p-3.5 flex items-start gap-3">
                <MessageCircle className="h-5 w-5 shrink-0 text-[#25D366] mt-0.5" />
                <p className="text-xs leading-relaxed text-[#2D1610]">
                  <strong>How confirmation works:</strong> Clicking confirm saves your
                  order and opens <strong>WhatsApp</strong> with a pre-written message
                  containing all order details. Just tap <strong>Send</strong> and our
                  bakery team will follow up right away!
                </p>
              </div>
            </form>
          )}

          {/* STEP 3: CONFIRMED + WHATSAPP REDIRECT */}
          {step === "confirmed" && confirmedOrder && (
            <div className="space-y-4 py-2 animate-pop-in">
              <div className="rounded-3xl bg-gradient-to-br from-[#FFF0F5] via-[#FFF9E6] to-[#E6FBF2] border-2 border-pink-100 p-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-lg shadow-emerald-500/30">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="font-display mt-3 text-2xl font-bold text-[#2D1610]">
                  Yay! Order Saved!
                </h3>
                <p className="mt-1 text-xs text-[#6E4E44]">
                  Send the pre-written WhatsApp message below so our bakers can confirm
                  &amp; follow up on your order.
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#FF2E6B] shadow-sm border border-pink-100">
                  <Sparkles className="h-3.5 w-3.5" />
                  Order ID: {confirmedOrder.orderCode}
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] hover:bg-[#1FB859] px-5 py-4 text-base font-extrabold text-white shadow-xl shadow-[#25D366]/30 transition"
              >
                <MessageCircle className="h-5 w-5" />
                Open WhatsApp &amp; Send Order
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-orange-100 bg-white px-4 py-2.5 text-xs font-bold text-[#2D1610] hover:border-[#FF3B74] transition"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Copied Order Text!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Pre-Written Order Text
                  </>
                )}
              </button>

              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                  Pre-Written WhatsApp Message Preview
                </p>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#2D1610] max-h-48 overflow-y-auto">
                  {whatsappMessage}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER CTA */}
        {step === "cart" && items.length > 0 && (
          <div className="border-t border-pink-100 bg-white p-5 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#6E4E44]">
                <span>Subtotal</span>
                <span className="font-semibold">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E4E44]">
                <span>Est. Delivery</span>
                <span className="font-semibold text-emerald-600">
                  {subtotal >= settings.freeDeliveryAbove
                    ? "FREE"
                    : formatINR(settings.deliveryFee)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep("checkout")}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] via-[#FF5E62] to-[#FF9945] px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-[#FF3B74]/30 hover:brightness-105 transition"
            >
              Proceed to Order Details
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {step === "checkout" && (
          <div className="border-t border-pink-100 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div>
                <span className="text-xs text-[#6E4E44] block">
                  Total ({deliveryFee === 0 ? "Free Delivery/Pickup" : `Incl. ₹${deliveryFee} delivery`})
                </span>
                <span className="font-display text-xl font-bold text-[#2D1610]">
                  {formatINR(grandTotal)}
                </span>
              </div>
              <button
                type="submit"
                form="uc-checkout-form"
                disabled={submitting}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#25D366] to-[#128C7E] px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-emerald-500/30 hover:brightness-105 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-5 w-5" />
                    Confirm &amp; WhatsApp
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === "confirmed" && (
          <div className="border-t border-pink-100 bg-white p-4">
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full rounded-2xl bg-[#2D1610] py-3 text-sm font-bold text-white hover:bg-[#4A251B] transition"
            >
              Back to Menu
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
