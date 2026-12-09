"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Search,
  Sparkles,
  MessageCircle,
  Heart,
  Clock,
  ShieldCheck,
  MapPin,
  Instagram,
  Plus,
  PackageCheck,
  Flame,
  SlidersHorizontal,
  Check,
  ChevronRight,
  Lock,
} from "lucide-react";
import type { CartItem, Category, Product, StoreSetting } from "@/types";
import { BrandLogo } from "@/components/BrandLogo";
import { VisitorTracker } from "@/components/VisitorTracker";
import { ProductModal } from "@/components/ProductModal";
import { CartDrawer } from "@/components/CartDrawer";
import { CustomOrderSection } from "@/components/CustomOrderSection";
import { OrderTrackerModal } from "@/components/OrderTrackerModal";
import { formatINR, sanitizePhoneForWhatsApp } from "@/lib/whatsapp";

interface StorefrontAppProps {
  initialProducts: Product[];
  initialCategories: Category[];
  settings: StoreSetting;
}

export function StorefrontApp({
  initialProducts,
  initialCategories,
  settings,
}: StorefrontAppProps) {
  const [products] = useState<Product[]>(initialProducts);
  const [categoryList] = useState<Category[]>(initialCategories);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("uc_cart_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("uc_cart_v1", JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.cartKey === newItem.cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === newItem.cartKey
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, newItem];
    });
    showToast(`Added ${newItem.productName} to your Craving Box!`);
  };

  const handleQuickAdd = (product: Product) => {
    const v = product.variants[0] || {
      label: "500g",
      weight: "500g",
      price: product.basePrice,
    };
    const dietary: "Eggless" = "Eggless";
    const flavor = product.flavors[0] || "Signature";
    handleAddToCart({
      cartKey: [product.id, v.label, dietary, flavor, ""].join("__"),
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantLabel: v.label,
      variantWeight: v.weight,
      dietary,
      flavor,
      cakeMessage: "",
      unitPrice: v.price,
      quantity: 1,
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) =>
        selectedCategory === "All" ? true : p.category === selectedCategory
      )
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.flavors.some((f) => f.toLowerCase().includes(q))
          : true
      )
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.basePrice - b.basePrice;
        if (sortBy === "price-desc") return b.basePrice - a.basePrice;
        return Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  const totalCartQty = useMemo(
    () => cartItems.reduce((s, i) => s + i.quantity, 0),
    [cartItems]
  );
  const totalCartPrice = useMemo(
    () => cartItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    [cartItems]
  );

  const directWhatsAppLink = `https://wa.me/${sanitizePhoneForWhatsApp(
    settings.whatsappNumber
  )}?text=${encodeURIComponent(
    `Hi ${settings.storeName}! I'd like to ask about your cakes and bakery treats.`
  )}`;

  const categoryPills = useMemo(
    () => [
      { id: "all", name: "All", colorFrom: "#FF3B74", colorTo: "#FF7A59" },
      ...categoryList.map((c) => ({
        id: c.id,
        name: c.name,
        colorFrom: c.colorFrom,
        colorTo: c.colorTo,
      })),
    ],
    [categoryList]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] pb-20 md:pb-0">
      <VisitorTracker path="/" />

      {/* Top Colourful Announcement Strip */}
      {settings.announcementText && (
        <div className="bg-gradient-to-r from-[#FF3B74] via-[#FF7A59] to-[#FFB800] px-4 py-2 text-center text-xs sm:text-sm font-bold text-white">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            {settings.announcementText}
          </span>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-pink-100/80 bg-[#FFFBF5]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#top" className="focus:outline-none">
            <BrandLogo storeName={settings.storeName} logoUrl={settings.logoUrl} />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-[#5C3D34]">
            <a href="#menu" className="hover:text-[#FF3B74] transition">
              Our Menu
            </a>
            <a href="#how-it-works" className="hover:text-[#FF3B74] transition">
              How to Order
            </a>
            <a href="#custom-orders" className="hover:text-[#FF3B74] transition">
              Custom Cakes
            </a>
            <button
              type="button"
              onClick={() => setTrackerOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#7C5CFF] transition"
            >
              <PackageCheck className="h-4 w-4" />
              Track Order
            </button>
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setTrackerOpen(true)}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-2xl border border-purple-100 bg-white text-[#7C5CFF] shadow-sm"
              aria-label="Track Order"
              title="Track Order"
            >
              <PackageCheck className="h-5 w-5" />
            </button>

            <a
              href={directWhatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-extrabold text-emerald-700 hover:bg-[#25D366] hover:text-white transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#FF3B74]/25 hover:brightness-105 active:scale-95 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Craving Box</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-[#FF2E6B]">
                {totalCartQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section
        id="top"
        className="relative overflow-hidden bg-bakery-dots pt-8 pb-14 sm:pt-12 sm:pb-20"
      >
        {/* Colourful pastel ambient blobs */}
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#FF3B74]/15 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#FFB800]/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#14B884]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-emerald-800 shadow-sm">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 border-[#14B884] bg-white">
                  <span className="h-2 w-2 rounded-full bg-[#14B884]" />
                </span>
                100% Pure Eggless Bakery • Freshly Baked Daily
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#2D1610]">
                100% Eggless,{" "}
                <span className="bg-gradient-to-r from-[#FF3B74] via-[#FF7A59] to-[#FFB800] bg-clip-text text-transparent">
                  Pure Sweet Joy
                </span>{" "}
                in Every Bite!
              </h1>

              <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg leading-relaxed text-[#6E4E44]">
                {settings.tagline}. Every single celebration cake, Korean bento
                cake, cupcake, brownie &amp; gift hamper is crafted in our{" "}
                <strong className="text-emerald-700">
                  100% egg-free kitchen
                </strong>{" "}
                — customize your box and confirm instantly on WhatsApp!
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1">
                <a
                  href="#menu"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] via-[#FF5E62] to-[#FF9945] px-7 py-4 text-base font-bold text-white shadow-xl shadow-[#FF3B74]/30 hover:brightness-105 active:scale-95 transition"
                >
                  Explore Bakery Menu
                  <ChevronRight className="h-5 w-5" />
                </a>
                <a
                  href="#custom-orders"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#7C5CFF]/25 bg-white px-6 py-4 text-base font-bold text-[#7C5CFF] shadow-sm hover:border-[#7C5CFF] hover:bg-violet-50 transition"
                >
                  <Sparkles className="h-5 w-5" />
                  Custom Cake Inquiry
                </a>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-md mx-auto lg:mx-0">
                <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 p-3 text-center shadow-sm">
                  <span className="font-display block text-lg sm:text-xl font-bold text-[#14B884]">
                    100% Eggless
                  </span>
                  <span className="text-[11px] font-bold text-emerald-900">
                    Pure Veg Kitchen
                  </span>
                </div>
                <div className="rounded-2xl bg-white/90 border border-pink-100 p-3 text-center shadow-sm">
                  <span className="font-display block text-lg sm:text-xl font-bold text-[#FF3B74]">
                    Baked Fresh
                  </span>
                  <span className="text-[11px] font-semibold text-[#6E4E44]">
                    Zero Preservatives
                  </span>
                </div>
                <div className="rounded-2xl bg-white/90 border border-amber-100 p-3 text-center shadow-sm">
                  <span className="font-display block text-lg sm:text-xl font-bold text-[#F59E0B]">
                    WhatsApp
                  </span>
                  <span className="text-[11px] font-semibold text-[#6E4E44]">
                    1-Tap Order Sync
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Visual Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg">
                <div className="rounded-[2.4rem] bg-gradient-to-br from-[#FF3B74] via-[#FFB800] to-[#14B884] p-2 shadow-2xl shadow-[#FF3B74]/25 rotate-1 hover:rotate-0 transition duration-500">
                  <div className="overflow-hidden rounded-[2rem] bg-white">
                    <img
                      src="/images/hero-bakery.jpg"
                      alt="Unbox Cravings - by Meenu's Kitchen colourful cakes, cupcakes, macarons and bakery box"
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                </div>

                {/* Floating badge 1 */}
                <div className="animate-float-slow absolute -left-3 sm:-left-6 top-8 rounded-2xl bg-white/95 backdrop-blur-md p-3 shadow-xl border-2 border-emerald-200 flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#14B884] to-[#0D9488] text-white">
                    <Heart className="h-5 w-5 fill-white" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-emerald-900">
                      100% Pure Eggless
                    </span>
                    <span className="block text-[11px] text-[#6E4E44]">
                      No eggs ever used
                    </span>
                  </div>
                </div>

                {/* Floating badge 2 */}
                <div className="absolute -right-2 sm:-right-5 bottom-8 rounded-2xl bg-white/95 backdrop-blur-md p-3 shadow-xl border border-emerald-100 flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25D366] text-white">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-[#2D1610]">
                      Instant WhatsApp
                    </span>
                    <span className="block text-[11px] text-emerald-700 font-semibold">
                      Direct baker follow-up
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS 3-STEP STRIP */}
      <section id="how-it-works" className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl bg-white border border-pink-100 p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF3B74] to-[#FF7A59] font-display text-xl font-bold text-white shadow-md">
                1
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#2D1610]">
                  Pick &amp; Customize
                </h3>
                <p className="mt-1 text-sm text-[#6E4E44]">
                  Choose your 100% eggless cakes, weights (500g / 1 kg / 2 kg),
                  flavors, and personalized cake message.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#25D366] to-[#14B884] font-display text-xl font-bold text-white shadow-md">
                2
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#2D1610]">
                  Confirm on WhatsApp
                </h3>
                <p className="mt-1 text-sm text-[#6E4E44]">
                  Tap confirm to jump straight into WhatsApp with your full
                  pre-written order summary ready to send.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#FFB800] font-display text-xl font-bold text-white shadow-md">
                3
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#2D1610]">
                  We Bake &amp; Follow Up
                </h3>
                <p className="mt-1 text-sm text-[#6E4E44]">
                  Our bakery team personally confirms your slot on WhatsApp, bakes
                  it fresh, and delivers joy to your door!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRODUCT MENU */}
      <section id="menu" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB800]/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#9A5B00]">
                  <Flame className="h-3.5 w-3.5" />
                  Fresh Out of the Oven
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
                  <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm border-2 border-[#14B884] bg-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#14B884]" />
                  </span>
                  All Treats 100% Eggless
                </span>
              </div>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-bold text-[#2D1610]">
                Explore Our 100% Eggless Menu
              </h2>
              <p className="mt-1 text-sm sm:text-base text-[#6E4E44]">
                Tap any treat to customize weight, flavor &amp; cake message — every item is completely egg-free!
              </p>
            </div>

            {/* Search + Sort */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E6254]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cakes, brownies..."
                  className="w-full rounded-2xl border-2 border-pink-100 bg-white pl-10 pr-4 py-2.5 text-sm text-[#2D1610] placeholder:text-[#B59287] focus:border-[#FF3B74] focus:outline-none"
                />
              </div>

              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E6254]" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "featured" | "price-asc" | "price-desc"
                    )
                  }
                  aria-label="Sort products"
                  className="rounded-2xl border-2 border-pink-100 bg-white pl-8 pr-4 py-2.5 text-xs font-bold text-[#2D1610] focus:border-[#FF3B74] focus:outline-none"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive Category Pills */}
          <div className="mt-6 flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
            {categoryPills.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  style={
                    active
                      ? {
                          backgroundImage: `linear-gradient(to right, ${cat.colorFrom}, ${cat.colorTo})`,
                        }
                      : undefined
                  }
                  className={`shrink-0 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition ${
                    active
                      ? "text-white shadow-lg shadow-pink-500/20 scale-[1.02]"
                      : "bg-white border border-pink-100 text-[#5C3D34] hover:border-[#FF3B74] hover:text-[#FF3B74]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-3xl border-2 border-dashed border-pink-200 bg-white p-12 text-center">
              <p className="font-display text-xl font-bold text-[#2D1610]">
                No treats match your current filter!
              </p>
              <p className="mt-1 text-sm text-[#6E4E44]">
                Try clearing your search or switching back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="mt-4 rounded-2xl bg-[#FF3B74] px-5 py-2.5 text-sm font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm hover:shadow-xl hover:shadow-pink-500/10 hover:-translate-y-1 transition duration-300"
                >
                  {/* Image container */}
                  <div
                    onClick={() => setActiveProduct(product)}
                    className="relative aspect-square cursor-pointer overflow-hidden bg-gradient-to-br from-[#FFF0F5] to-[#FFF6D8]"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />

                    {product.shortTag && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-3 py-1 text-[11px] font-extrabold text-white shadow-md">
                        <Sparkles className="h-3 w-3" />
                        {product.shortTag}
                      </span>
                    )}

                    <span
                      title="100% Pure Eggless"
                      className="absolute right-3 top-3 flex h-7 items-center gap-1 rounded-full bg-white/95 px-2.5 text-[10px] font-extrabold text-emerald-700 shadow-sm border border-emerald-100"
                    >
                      <span className="inline-flex h-3 w-3 items-center justify-center rounded-[2px] border border-[#14B884]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#14B884]" />
                      </span>
                      100% Eggless
                    </span>
                  </div>

                  {/* Card details */}
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5E62]">
                      {product.category}
                    </span>
                    <h3
                      onClick={() => setActiveProduct(product)}
                      className="font-display mt-1 cursor-pointer text-lg font-bold text-[#2D1610] group-hover:text-[#FF3B74] transition line-clamp-1"
                    >
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6E4E44] line-clamp-2 flex-1">
                      {product.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {product.variants.slice(0, 3).map((v) => (
                        <span
                          key={v.label}
                          className="rounded-lg bg-[#FFF6EB] px-2 py-0.5 text-[10px] font-bold text-[#8E5629]"
                        >
                          {v.weight}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-pink-50">
                      <div>
                        <span className="block text-[10px] font-semibold text-[#8E6254]">
                          Starts at
                        </span>
                        <span className="font-display text-xl font-bold text-[#2D1610]">
                          {formatINR(product.basePrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="rounded-xl border-2 border-pink-100 bg-[#FFF5F8] px-3 py-2 text-xs font-bold text-[#FF2E6B] hover:border-[#FF3B74] transition"
                        >
                          Customize
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          title="Quick add default option"
                          aria-label={`Quick add ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B74] to-[#FF7A59] text-white shadow-md shadow-[#FF3B74]/25 hover:brightness-105 active:scale-95 transition"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CUSTOM CAKE INQUIRY SECTION */}
      <CustomOrderSection />

      {/* FOOTER */}
      <footer className="mt-auto border-t border-pink-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <BrandLogo
                storeName={settings.storeName}
                logoUrl={settings.logoUrl}
              />
              <p className="max-w-sm text-sm leading-relaxed text-[#6E4E44]">
                {settings.tagline}. A 100% pure eggless bakery crafting joyful
                cakes, brownies &amp; hampers with Belgian chocolate and real
                fruit compotes.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={directWhatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white hover:bg-[#1FB859] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                {settings.instagramHandle && (
                  <a
                    href={
                      settings.instagramHandle.startsWith("http")
                        ? settings.instagramHandle
                        : `https://www.instagram.com/${settings.instagramHandle.replace(/^@/, "")}/`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 border border-pink-200 px-3.5 py-2 text-xs font-bold text-[#FF2E6B] hover:bg-gradient-to-r hover:from-[#FF3B74] hover:to-[#FF7A59] hover:text-white hover:border-transparent transition"
                  >
                    <Instagram className="h-4 w-4" />
                    {settings.instagramHandle.startsWith("http")
                      ? "@_meenus_kitchen_"
                      : settings.instagramHandle}
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm text-[#6E4E44]">
              <h4 className="font-display text-base font-bold text-[#2D1610]">
                {settings.storeAddress?.trim()
                  ? "Visit Our Kitchen"
                  : "Kitchen Hours & Delivery"}
              </h4>
              {settings.storeAddress?.trim() && (
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#FF3B74] mt-0.5" />
                  {settings.storeAddress}
                </p>
              )}
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#FFB800]" />
                {settings.storeHours}
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#14B884]" />
                Free delivery on orders above {formatINR(settings.freeDeliveryAbove)}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <h4 className="font-display text-base font-bold text-[#2D1610]">
                Quick Links
              </h4>
              <ul className="space-y-2 text-[#6E4E44] font-medium">
                <li>
                  <a href="#menu" className="hover:text-[#FF3B74]">
                    Browse Menu
                  </a>
                </li>
                <li>
                  <a href="#custom-orders" className="hover:text-[#FF3B74]">
                    Custom Cake Inquiry
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setTrackerOpen(true)}
                    className="hover:text-[#7C5CFF]"
                  >
                    Track My Order
                  </button>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E6254] hover:text-[#2D1610] pt-1"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Business Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-pink-50 pt-6 text-xs text-[#8E6254]">
            <span>
              © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
            </span>
            <span>Unwrap. Indulge. Repeat. • Crafted fresh at Meenu&apos;s Kitchen.</span>
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY BOTTOM BAR (for effortless mobile ordering) */}
      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t border-pink-100 bg-white/95 backdrop-blur-md px-4 py-2.5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          {totalCartQty > 0 ? (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex flex-1 items-center justify-between rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-4 py-3 text-white shadow-lg"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <ShoppingBag className="h-4 w-4" />
                {totalCartQty} {totalCartQty === 1 ? "item" : "items"} •{" "}
                {formatINR(totalCartPrice)}
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider">
                Checkout →
              </span>
            </button>
          ) : (
            <>
              <a
                href="#menu"
                className="flex-1 rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] py-2.5 text-center text-sm font-bold text-white shadow-md"
              >
                Browse Cakes
              </a>
              <a
                href={directWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-md"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </>
          )}
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 animate-pop-in">
          <div className="flex items-center gap-2 rounded-full bg-[#2D1610] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-2xl">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#14B884]">
              <Check className="h-3 w-3 text-white" />
            </span>
            {toast}
          </div>
        </div>
      )}

      {/* MODALS & DRAWERS */}
      {activeProduct && (
        <ProductModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      <OrderTrackerModal
        open={trackerOpen}
        onClose={() => setTrackerOpen(false)}
      />
    </div>
  );
}
