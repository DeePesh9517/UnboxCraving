"use client";

import React, { useState } from "react";
import { X, Plus, Minus, Sparkles, Check, ShoppingBag } from "lucide-react";
import type { CartItem, Product } from "@/types";
import { formatINR } from "@/lib/whatsapp";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const defaultVariant = product.variants[0] || {
    label: "Standard",
    weight: "500g",
    price: product.basePrice,
  };

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [dietary, setDietary] = useState<"Eggless" | "With Egg">(
    product.egglessAvailable ? "Eggless" : "With Egg"
  );
  const [flavor, setFlavor] = useState(product.flavors[0] || "Signature Classic");
  const [cakeMessage, setCakeMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const activeVariant = product.variants[selectedVariantIdx] || defaultVariant;
  const lineTotal = activeVariant.price * quantity;

  const handleAdd = () => {
    const cleanMsg = cakeMessage.trim();
    const cartKey = [
      product.id,
      activeVariant.label,
      dietary,
      flavor,
      cleanMsg.toLowerCase(),
    ].join("__");

    onAddToCart({
      cartKey,
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantLabel: activeVariant.label,
      variantWeight: activeVariant.weight,
      dietary,
      flavor,
      cakeMessage: cleanMsg,
      unitPrice: activeVariant.price,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D1610]/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFBF5] shadow-2xl border border-pink-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#2D1610] shadow-md hover:bg-[#FF3B74] hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Image preview */}
          <div className="sm:col-span-5 relative bg-gradient-to-br from-[#FFF0F5] to-[#FFF6D8] p-4 sm:p-5 flex items-center justify-center">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-square w-full max-w-[260px] sm:max-w-none rounded-2xl object-cover shadow-lg ring-4 ring-white"
            />
            {product.shortTag && (
              <span className="absolute left-6 top-6 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-3 py-1 text-xs font-bold text-white shadow-md">
                <Sparkles className="h-3 w-3" />
                {product.shortTag}
              </span>
            )}
          </div>

          {/* Customization controls */}
          <div className="sm:col-span-7 p-5 sm:p-6 space-y-5">
            <div>
              <span className="inline-block rounded-full bg-[#FFB800]/20 px-3 py-0.5 text-xs font-bold text-[#9A5B00]">
                {product.category}
              </span>
              <h3 className="font-display mt-2 text-2xl font-bold text-[#2D1610]">
                {product.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6E4E44]">
                {product.description}
              </p>
            </div>

            {/* Size / Weight Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                1. Choose Size / Weight
              </label>
              <div className="grid grid-cols-1 gap-2">
                {product.variants.map((variant, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={variant.label}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                        selected
                          ? "border-[#FF3B74] bg-[#FFF0F5] shadow-sm"
                          : "border-orange-100 bg-white hover:border-pink-200"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            selected
                              ? "border-[#FF3B74] bg-[#FF3B74] text-white"
                              : "border-stone-300"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="text-sm font-semibold text-[#2D1610]">
                          {variant.label}
                        </span>
                      </div>
                      <span className="font-display text-base font-bold text-[#FF2E6B]">
                        {formatINR(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dietary Preference */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                2. Dietary Preference
              </label>
              <div className="flex gap-2.5">
                {product.egglessAvailable && (
                  <button
                    type="button"
                    onClick={() => setDietary("Eggless")}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 px-3 text-sm font-bold transition ${
                      dietary === "Eggless"
                        ? "border-[#14B884] bg-emerald-50 text-emerald-800 shadow-sm"
                        : "border-orange-100 bg-white text-[#6E4E44]"
                    }`}
                  >
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 border-[#14B884]">
                      <span className="h-2 w-2 rounded-full bg-[#14B884]" />
                    </span>
                    100% Eggless
                  </button>
                )}
                {product.eggAvailable && (
                  <button
                    type="button"
                    onClick={() => setDietary("With Egg")}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 px-3 text-sm font-bold transition ${
                      dietary === "With Egg"
                        ? "border-amber-500 bg-amber-50 text-amber-900 shadow-sm"
                        : "border-orange-100 bg-white text-[#6E4E44]"
                    }`}
                  >
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 border-amber-600">
                      <span className="h-2 w-2 rounded-full bg-amber-600" />
                    </span>
                    With Egg
                  </button>
                )}
              </div>
            </div>

            {/* Flavor Pills */}
            {product.flavors.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                  3. Select Flavor Profile
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((fl) => {
                    const active = flavor === fl;
                    return (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => setFlavor(fl)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#7C5CFF] text-white shadow-md shadow-[#7C5CFF]/25"
                            : "bg-white border border-purple-100 text-[#5C3D34] hover:border-[#7C5CFF]"
                        }`}
                      >
                        {fl}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Cake Message */}
            {product.customMessageAllowed && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#8E6254]">
                    Message on Cake / Gift Note (Optional)
                  </label>
                  <span className="text-[11px] text-[#8E6254]">
                    {cakeMessage.length}/60
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder='e.g. "Happy Birthday Ananya!"'
                  className="w-full rounded-2xl border-2 border-orange-100 bg-white px-4 py-2.5 text-sm text-[#2D1610] placeholder:text-[#B59287] focus:border-[#FF3B74] focus:outline-none"
                />
              </div>
            )}

            {/* Quantity & Add CTA */}
            <div className="flex items-center gap-3 pt-2 border-t border-pink-100">
              <div className="flex items-center rounded-2xl border-2 border-pink-100 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#2D1610] hover:text-[#FF3B74]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-display text-base font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-2.5 text-[#2D1610] hover:text-[#FF3B74]"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] via-[#FF5E62] to-[#FF9945] px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#FF3B74]/30 hover:brightness-105 active:scale-[0.99] transition"
              >
                <ShoppingBag className="h-5 w-5" />
                Add to Box • {formatINR(lineTotal)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
