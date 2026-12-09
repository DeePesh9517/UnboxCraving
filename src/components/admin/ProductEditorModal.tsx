"use client";

import React, { useState } from "react";
import { X, Plus, Trash2, Loader2, Image as ImageIcon } from "lucide-react";
import {
  BAKERY_CATEGORIES,
  type Category,
  type Product,
  type ProductVariant,
} from "@/types";

interface ProductEditorModalProps {
  product: Product | null; // null = create new
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

const PRESET_IMAGES = [
  { label: "Berry Cake", url: "/images/products/cake-berry.jpg" },
  { label: "Chocolate Truffle", url: "/images/products/cake-chocolate.svg" },
  { label: "Mango Cake", url: "/images/products/cake-mango.svg" },
  { label: "Bento Cake", url: "/images/products/cake-bento.jpg" },
  { label: "Cupcakes Box", url: "/images/products/cupcakes-box.jpg" },
  { label: "Fudge Brownies", url: "/images/products/brownies-stack.svg" },
  { label: "Biscoff Cheesecake", url: "/images/products/cheesecake-biscoff.svg" },
  { label: "Gift Hamper", url: "/images/products/hamper-box.svg" },
];

export function ProductEditorModal({
  product,
  categories,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const categoryOptions = Array.from(
    new Set([
      ...(categories.length > 0
        ? categories.map((c) => c.name)
        : [...BAKERY_CATEGORIES]),
      ...(product?.category ? [product.category] : []),
    ])
  );

  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(
    product?.category || categoryOptions[0] || BAKERY_CATEGORIES[0]
  );
  const [description, setDescription] = useState(product?.description || "");
  const [shortTag, setShortTag] = useState(product?.shortTag || "");
  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl || PRESET_IMAGES[0].url
  );
  const [customMessageAllowed, setCustomMessageAllowed] = useState(
    product?.customMessageAllowed ?? true
  );
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
  const [flavorsText, setFlavorsText] = useState(
    (product?.flavors || ["Vanilla Berry", "Belgian Chocolate"]).join(", ")
  );
  const [variants, setVariants] = useState<ProductVariant[]>(
    product?.variants?.length
      ? product.variants
      : [
          { label: "500g (Serves 4-6)", weight: "500g", price: 699 },
          { label: "1 kg (Serves 8-12)", weight: "1 kg", price: 1299 },
        ]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleVariantChange = (
    idx: number,
    field: keyof ProductVariant,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === idx
          ? { ...v, [field]: field === "price" ? Number(value) || 0 : value }
          : v
      )
    );
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError("Please choose an image smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validVariants = variants.filter(
      (v) => v.label.trim() && v.weight.trim() && v.price > 0
    );
    if (validVariants.length === 0) {
      setError("Please add at least one size/weight option with a valid price.");
      return;
    }

    const basePrice = Math.min(...validVariants.map((v) => v.price));
    const flavors = flavorsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const endpoint = product
        ? `/api/products/${product.id}`
        : "/api/products";
      const method = product ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          description: description.trim(),
          shortTag: shortTag.trim() || null,
          basePrice,
          imageUrl: imageUrl.trim(),
          egglessAvailable: true,
          eggAvailable: false,
          customMessageAllowed,
          variants: validVariants,
          flavors,
          isFeatured,
          isAvailable,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save listing.");
        setSaving(false);
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1610]/55 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FFFBF5] p-6 shadow-2xl border border-pink-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-pink-100">
          <h3 className="font-display text-2xl font-bold text-[#2D1610]">
            {product ? "Edit Bakery Listing" : "Add New Bakery Listing"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2D1610] shadow-sm hover:bg-[#FF3B74] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                Product Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Raspberry Velvet Cake"
                className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                Badge Tag (Optional)
              </label>
              <input
                value={shortTag}
                onChange={(e) => setShortTag(e.target.value)}
                placeholder="e.g. Bestseller, New, Chef's Special"
                className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                Flavors (comma-separated)
              </label>
              <input
                value={flavorsText}
                onChange={(e) => setFlavorsText(e.target.value)}
                placeholder="Belgian Truffle, Hazelnut Crunch"
                className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E4E44] mb-1">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mouth-watering description of sponge, frosting, toppings..."
              className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
            />
          </div>

          {/* Image Picker */}
          <div className="rounded-2xl border border-pink-100 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#8E6254] flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-[#FF3B74]" />
                Product Image
              </label>
              <label className="cursor-pointer rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-bold text-[#FF2E6B] hover:bg-pink-100">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Preview"
                className="h-16 w-16 rounded-xl object-cover border border-pink-100 shrink-0"
              />
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL or choose preset below"
                className="flex-1 rounded-xl border border-orange-100 bg-[#FFFBF5] px-3 py-2 text-xs focus:border-[#FF3B74] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setImageUrl(img.url)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    imageUrl === img.url
                      ? "border-[#FF3B74] bg-[#FFF0F5] text-[#FF2E6B]"
                      : "border-stone-200 bg-white text-[#6E4E44] hover:border-pink-300"
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          {/* Variants Editor */}
          <div className="rounded-2xl border border-pink-100 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#8E6254]">
                Weight / Size Variants &amp; Prices (₹)
              </label>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    { label: "2 kg (Party)", weight: "2 kg", price: 2499 },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Option
              </button>
            </div>

            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center"
                >
                  <input
                    value={v.label}
                    onChange={(e) =>
                      handleVariantChange(idx, "label", e.target.value)
                    }
                    placeholder="Label (e.g. 500g Serves 5)"
                    className="col-span-5 rounded-xl border border-orange-100 px-3 py-2 text-xs"
                  />
                  <input
                    value={v.weight}
                    onChange={(e) =>
                      handleVariantChange(idx, "weight", e.target.value)
                    }
                    placeholder="Weight (500g)"
                    className="col-span-3 rounded-xl border border-orange-100 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    value={v.price}
                    onChange={(e) =>
                      handleVariantChange(idx, "price", e.target.value)
                    }
                    placeholder="₹ Price"
                    className="col-span-3 rounded-xl border border-orange-100 px-3 py-2 text-xs font-bold"
                  />
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 flex justify-center text-stone-400 hover:text-rose-500 disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-bold">
            {[
              {
                label: "Visible on Storefront",
                checked: isAvailable,
                onChange: setIsAvailable,
              },
              {
                label: "Featured Item",
                checked: isFeatured,
                onChange: setIsFeatured,
              },
              {
                label: "Allow Cake Message",
                checked: customMessageAllowed,
                onChange: setCustomMessageAllowed,
              },
            ].map((toggle) => (
              <label
                key={toggle.label}
                className="flex items-center gap-2 rounded-xl border border-pink-100 bg-white px-3 py-2.5 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={toggle.checked}
                  onChange={(e) => toggle.onChange(e.target.checked)}
                  className="h-4 w-4 accent-[#FF3B74]"
                />
                <span className="text-[#2D1610]">{toggle.label}</span>
              </label>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
            All listings are automatically tagged as 100% Pure Eggless.
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-pink-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-bold text-[#6E4E44]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {product ? "Save Changes" : "Create Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
