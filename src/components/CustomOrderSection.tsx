"use client";

import React, { useState } from "react";
import { Sparkles, MessageCircle, CheckCircle2, Loader2, Cake } from "lucide-react";

export function CustomOrderSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [occasion, setOccasion] = useState("Birthday Celebration");
  const [eventDate, setEventDate] = useState("");
  const [servings, setServings] = useState("15-20 guests");
  const [flavorPreference, setFlavorPreference] = useState("");
  const [dietary, setDietary] = useState<"Eggless" | "With Egg">("Eggless");
  const [budget, setBudget] = useState("₹2,000 – ₹4,000");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successUrl, setSuccessUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: email.trim() || undefined,
          occasion,
          eventDate: eventDate || undefined,
          servings,
          flavorPreference: flavorPreference || undefined,
          dietary,
          budget,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
        setSubmitting(false);
        return;
      }
      setSuccessUrl(data.whatsappUrl);
      setName("");
      setPhone("");
      setEmail("");
      setFlavorPreference("");
      setMessage("");
    } catch {
      setError("Network error while sending request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="custom-orders" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FF3B74] via-[#FF6B6B] to-[#FFB800] p-1 shadow-2xl shadow-[#FF3B74]/20">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[1.8rem] bg-[#FFFBF5] overflow-hidden">
          {/* Left Story Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#FF3B74] via-[#FF5E62] to-[#FF9945] p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-xl" />
            <div className="absolute -left-10 -bottom-10 h-44 w-44 rounded-full bg-[#FFE066]/25 blur-xl" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-3.5 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                Bespoke Creations
              </span>
              <h2 className="font-display mt-4 text-3xl sm:text-4xl font-bold leading-tight">
                Dreaming of a Custom Theme Cake or Party Hamper?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed">
                Multi-tier birthday centerpieces, pastel baby shower dessert tables,
                wedding cakes, or corporate gifting boxes — tell us your vision and our
                pastry chefs will craft it fresh!
              </p>

              <div className="mt-7 space-y-3 text-sm font-semibold">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                    <Cake className="h-4 w-4" />
                  </span>
                  Custom colours, toppers &amp; edible art
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  100% Eggless &amp; low-sugar options available
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  Quick quote &amp; design chat on WhatsApp
                </div>
              </div>
            </div>

            <p className="relative z-10 mt-8 text-xs text-white/80">
              Recommended: book custom theme cakes at least 48 hours ahead.
            </p>
          </div>

          {/* Right Interactive Form */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            {successUrl ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-8 animate-pop-in">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="font-display mt-4 text-2xl font-bold text-[#2D1610]">
                  Custom Request Received!
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#6E4E44]">
                  We&apos;ve saved your custom cake inquiry. Want an even faster reply
                  or to share reference photos? Chat with us on WhatsApp now!
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={successUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 hover:bg-[#1FB859] transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Details on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSuccessUrl(null)}
                    className="rounded-2xl border-2 border-pink-100 bg-white px-5 py-3 text-sm font-bold text-[#2D1610] hover:border-[#FF3B74]"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-display text-2xl font-bold text-[#2D1610]">
                  Tell Us About Your Celebration
                </h3>
                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Your Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      WhatsApp Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Occasion *
                    </label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    >
                      <option>Birthday Celebration</option>
                      <option>Anniversary / Wedding</option>
                      <option>Baby Shower / Gender Reveal</option>
                      <option>Corporate Gifting / Event</option>
                      <option>Festive Hamper Bulk Order</option>
                      <option>Other Custom Request</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Dietary
                    </label>
                    <select
                      value={dietary}
                      onChange={(e) =>
                        setDietary(e.target.value as "Eggless" | "With Egg")
                      }
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    >
                      <option value="Eggless">100% Eggless</option>
                      <option value="With Egg">With Egg</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Approx. Servings
                    </label>
                    <input
                      value={servings}
                      onChange={(e) => setServings(e.target.value)}
                      placeholder="e.g. 25 guests"
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Favorite Flavor
                    </label>
                    <input
                      value={flavorPreference}
                      onChange={(e) => setFlavorPreference(e.target.value)}
                      placeholder="e.g. Belgian Truffle"
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Est. Budget
                    </label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full rounded-xl border-2 border-orange-100 bg-white px-3 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    >
                      <option>Under ₹2,000</option>
                      <option>₹2,000 – ₹4,000</option>
                      <option>₹4,000 – ₹8,000</option>
                      <option>₹8,000+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                    Theme / Design Idea *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your theme colours, tiers, flavors, or any message you'd like!"
                    className="w-full rounded-xl border-2 border-orange-100 bg-white px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C5CFF] to-[#FF3B74] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C5CFF]/25 hover:brightness-105 disabled:opacity-60 transition"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Request Custom Quote
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
