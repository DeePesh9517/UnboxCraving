"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, Eye, EyeOff, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@unboxcraving.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFBF5] bg-bakery-dots px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#FF3B74]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#FFB800]/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#6E4E44] hover:text-[#FF3B74] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Unbox Cravings - by Meenu&apos;s Kitchen Storefront
        </Link>

        <div className="rounded-[2rem] border border-pink-100 bg-white p-7 sm:p-9 shadow-2xl shadow-pink-500/10">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-bold text-[#7C5CFF]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Admin Portal
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold text-[#2D1610]">
              Welcome Back, Baker!
            </h1>
            <p className="mt-1 text-xs text-[#6E4E44]">
              Sign in to manage bakery listings, track orders, and view visitors.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E6254]" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@unboxcraving.com"
                  className="w-full rounded-xl border-2 border-orange-100 bg-[#FFFBF5] pl-10 pr-4 py-3 text-sm focus:border-[#FF3B74] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6E4E44] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E6254]" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border-2 border-orange-100 bg-[#FFFBF5] pl-10 pr-11 py-3 text-sm focus:border-[#FF3B74] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E6254] hover:text-[#2D1610]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] via-[#FF5E62] to-[#FF9945] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF3B74]/30 hover:brightness-105 disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Admin Panel
                </>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3.5 text-[11px] text-amber-900">
            <span className="font-bold block mb-0.5">
              Default Initial Credentials (change in Settings):
            </span>
            Email: <code className="font-mono font-bold">admin@unboxcraving.com</code>
            <br />
            Password: <code className="font-mono font-bold">UnboxAdmin123!</code>
          </div>
        </div>
      </div>
    </div>
  );
}
