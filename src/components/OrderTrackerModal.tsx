"use client";

import React, { useState } from "react";
import { X, Search, Loader2, PackageCheck, Clock } from "lucide-react";
import { ORDER_STATUS_META, type Order, type OrderStatus } from "@/types";
import { formatINR } from "@/lib/whatsapp";

const PROGRESS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "PENDING_CONFIRMATION", label: "Received" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "BAKING", label: "Baking Fresh" },
  { status: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { status: "COMPLETED", label: "Delivered" },
];

export function OrderTrackerModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  if (!open) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/lookup?code=${encodeURIComponent(code.trim())}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Could not look up your order right now.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order
    ? PROGRESS_STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1610]/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in relative w-full max-w-lg rounded-3xl bg-[#FFFBF5] p-6 shadow-2xl border border-pink-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2D1610] shadow-sm hover:bg-[#FF3B74] hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#FF3B74] text-white shadow-md">
            <PackageCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#2D1610]">
              Track Your Craving Order
            </h3>
            <p className="text-xs text-[#6E4E44]">
              Enter your Order ID (e.g. UC-261208-1024) and phone number
            </p>
          </div>
        </div>

        <form onSubmit={handleLookup} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Order ID (UC-...)"
              className="rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm font-semibold uppercase focus:border-[#7C5CFF] focus:outline-none"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit Phone Number"
              className="rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#7C5CFF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C5CFF] to-[#FF3B74] py-3 text-sm font-bold text-white shadow-md hover:brightness-105 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Check Live Order Status
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-5 rounded-2xl border border-pink-100 bg-white p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-display text-base font-bold text-[#2D1610]">
                  {order.orderCode}
                </span>
                <p className="text-xs text-[#6E4E44]">
                  {order.deliveryDate} • {order.deliverySlot}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_META[order.status].badgeClass
                }`}
              >
                {ORDER_STATUS_META[order.status].label}
              </span>
            </div>

            {order.status !== "CANCELLED" && (
              <div className="grid grid-cols-5 gap-1 pt-1">
                {PROGRESS_STEPS.map((st, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={st.status} className="text-center">
                      <div
                        className={`mx-auto h-2.5 w-full rounded-full ${
                          done
                            ? "bg-gradient-to-r from-[#FF3B74] to-[#FFB800]"
                            : "bg-stone-100"
                        }`}
                      />
                      <span
                        className={`mt-1.5 block text-[10px] font-bold ${
                          done ? "text-[#2D1610]" : "text-stone-400"
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-pink-50 pt-3 space-y-1.5">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between text-xs text-[#2D1610]"
                >
                  <span>
                    {item.productName} ({item.variantLabel}, {item.dietary}) ×{" "}
                    {item.quantity}
                  </span>
                  <span className="font-bold">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-stone-100 pt-2 text-sm font-bold text-[#2D1610]">
                <span className="flex items-center gap-1 text-xs text-[#6E4E44]">
                  <Clock className="h-3.5 w-3.5" />
                  {order.fulfillmentType === "DELIVERY" ? "Delivery" : "Pickup"}
                </span>
                <span>Total: {formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
