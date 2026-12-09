"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  CakeSlice,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  MessageCircle,
  Search,
  Download,
  Smartphone,
  Monitor,
  Tablet,
  Database,
  Check,
  Loader2,
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  ORDER_STATUS_META,
  type Category,
  type Customer,
  type DashboardSummary,
  type Inquiry,
  type InquiryStatus,
  type Order,
  type OrderStatus,
  type Product,
  type StoreSetting,
  type VisitorLog,
} from "@/types";
import { BrandLogo } from "@/components/BrandLogo";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";
import { CategoryManager } from "@/components/admin/CategoryManager";
import {
  buildAdminFollowUpWhatsAppUrl,
  formatINR,
  sanitizePhoneForWhatsApp,
} from "@/lib/whatsapp";

type AdminTab = "overview" | "orders" | "products" | "visitors" | "settings";

interface AdminDashboardProps {
  admin: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export function AdminDashboard({ admin }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [listingsSubTab, setListingsSubTab] = useState<"items" | "categories">(
    "items"
  );
  const [visitorSubTab, setVisitorSubTab] = useState<
    "customers" | "inquiries" | "analytics"
  >("customers");

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [settings, setSettings] = useState<StoreSetting | null>(null);

  // Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // Modals & notifications
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(
    undefined
  );
  const [toast, setToast] = useState<string | null>(null);

  // Settings form state
  const [savingSettings, setSavingSettings] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, ordRes, prodRes, catRes, custRes, inqRes, visRes, setRes] =
        await Promise.all([
          fetch("/api/admin/dashboard"),
          fetch("/api/orders"),
          fetch("/api/products?all=true"),
          fetch("/api/categories?all=true"),
          fetch("/api/customers"),
          fetch("/api/inquiries"),
          fetch("/api/visitors?limit=150"),
          fetch("/api/settings"),
        ]);

      if (dashRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      const [dash, ord, prod, cat, cust, inq, vis, set] = await Promise.all([
        dashRes.json(),
        ordRes.json(),
        prodRes.json(),
        catRes.json(),
        custRes.json(),
        inqRes.json(),
        visRes.json(),
        setRes.json(),
      ]);

      setSummary(dash);
      setOrders(ord.orders || []);
      setProducts(prod.products || []);
      setCategories(cat.categories || []);
      setCustomers(cust.customers || []);
      setInquiries(inq.inquiries || []);
      setVisitors(vis.visitors || []);
      setSettings(set.settings || null);
    } catch (err) {
      console.error("Failed loading admin data:", err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Order marked as ${ORDER_STATUS_META[status].label}`);
      loadAllData();
    }
  };

  const handleOrderNotesSave = async (orderId: string, adminNotes: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotes }),
    });
    if (res.ok) {
      notify("Baker notes saved");
    }
  };

  const handleDeleteOrder = async (orderId: string, orderCode: string) => {
    if (!window.confirm(`Delete order ${orderCode}? This cannot be undone.`)) {
      return;
    }
    const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
    if (res.ok) {
      notify(`Deleted order ${orderCode}`);
      loadAllData();
    }
  };

  const handleToggleProductAvailability = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !product.isAvailable }),
    });
    if (res.ok) {
      notify(
        product.isAvailable
          ? `${product.name} hidden from storefront`
          : `${product.name} is now live!`
      );
      loadAllData();
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Remove "${product.name}" from your catalog?`)) return;
    const res = await fetch(`/api/products/${product.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify(`Removed ${product.name}`);
      loadAllData();
    }
  };

  const handleInquiryStatusChange = async (
    id: string,
    status: InquiryStatus
  ) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Inquiry status updated to ${status}`);
      loadAllData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: settings.storeName,
          tagline: settings.tagline,
          logoUrl: settings.logoUrl || "",
          whatsappNumber: settings.whatsappNumber,
          instagramHandle: settings.instagramHandle,
          announcementText: settings.announcementText,
          storeAddress: settings.storeAddress,
          storeHours: settings.storeHours,
          deliveryFee: Number(settings.deliveryFee),
          freeDeliveryAbove: Number(settings.freeDeliveryAbove),
        }),
      });
      if (res.ok) {
        notify("Store settings updated!");
        loadAllData();
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPasswordMsg({ type: "err", text: data.error || "Update failed" });
    } else {
      setPasswordMsg({ type: "ok", text: "Admin password updated successfully!" });
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const exportCustomersCsv = () => {
    const header = [
      "Name",
      "Phone",
      "Email",
      "Address",
      "Total Orders",
      "Total Spent (INR)",
      "Last Active",
    ];
    const rows = customers.map((c) => [
      `"${(c.name || "").replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      `"${c.email || ""}"`,
      `"${(c.address || "").replace(/"/g, '""')}"`,
      c.totalOrders,
      c.totalSpent,
      c.lastOrderAt || c.createdAt,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `unbox-cravings-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderStatusFilter === "ALL" || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.orderCode.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q)
    );
  });

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "orders",
      label: "Orders",
      icon: <ShoppingBag className="h-4 w-4" />,
      badge: summary?.metrics.pendingOrders || undefined,
    },
    {
      id: "products",
      label: "Listings",
      icon: <CakeSlice className="h-4 w-4" />,
      badge: products.length || undefined,
    },
    {
      id: "visitors",
      label: "Visitors & CRM",
      icon: <Users className="h-4 w-4" />,
      badge: summary?.metrics.newInquiries || undefined,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#2D1610]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-pink-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo
              storeName={settings?.storeName || "Unbox Cravings - by Meenu's Kitchen"}
              logoUrl={settings?.logoUrl}
              compact
            />
            <div>
              <h1 className="font-display text-lg font-bold leading-tight">
                Admin Studio
              </h1>
              <p className="text-[11px] text-[#6E4E44] hidden sm:block">
                Signed in as {admin.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAllData}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-pink-100 bg-[#FFFBF5] text-[#6E4E44] hover:text-[#FF3B74]"
              title="Refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-pink-100 bg-pink-50 px-3 py-2 text-xs font-bold text-[#FF2E6B] hover:bg-[#FF3B74] hover:text-white transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Storefront</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D1610] px-3 py-2 text-xs font-bold text-white hover:bg-[#4A251B] transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tab Bar */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5">
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] text-white shadow-md shadow-[#FF3B74]/20"
                    : "text-[#6E4E44] hover:bg-pink-50 hover:text-[#FF2E6B]"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? "bg-white/25 text-white"
                        : "bg-pink-100 text-[#FF2E6B]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Storage Mode Banner */}
        {summary?.storageMode === "local-dev" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                <strong>Local Dev Database Active:</strong> Everything works and
                persists locally in <code>data/local-db.json</code>. Connect a{" "}
                <strong>Neon / Vercel Postgres</strong> <code>DATABASE_URL</code>{" "}
                when deploying to Vercel to switch automatically to PostgreSQL.
              </span>
            </div>
          </div>
        )}

        {loading && !summary ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-[#FF3B74]" />
          </div>
        ) : (
          <>
            {/* ============================================================ */}
            {/* TAB 1: OVERVIEW */}
            {/* ============================================================ */}
            {activeTab === "overview" && summary && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-3xl bg-gradient-to-br from-[#FF3B74] to-[#FF7A59] p-5 text-white shadow-lg shadow-[#FF3B74]/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                      Total Revenue
                    </span>
                    <p className="font-display mt-2 text-2xl sm:text-3xl font-bold">
                      {formatINR(summary.metrics.totalRevenue)}
                    </p>
                    <span className="mt-1 block text-xs text-white/85">
                      Across {summary.metrics.totalOrders} placed orders
                    </span>
                  </div>

                  <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      Pending WhatsApp
                    </span>
                    <p className="font-display mt-2 text-3xl font-bold text-[#2D1610]">
                      {summary.metrics.pendingOrders}
                    </p>
                    <span className="mt-1 block text-xs text-[#6E4E44]">
                      {summary.metrics.confirmedOrders} active •{" "}
                      {summary.metrics.completedOrders} completed
                    </span>
                  </div>

                  <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      Customers &amp; Leads
                    </span>
                    <p className="font-display mt-2 text-3xl font-bold text-[#2D1610]">
                      {summary.metrics.totalCustomers}
                    </p>
                    <span className="mt-1 block text-xs text-[#6E4E44]">
                      {summary.metrics.newInquiries} new custom cake inquiries
                    </span>
                  </div>

                  <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7C5CFF]">
                      Site Visits
                    </span>
                    <p className="font-display mt-2 text-3xl font-bold text-[#2D1610]">
                      {summary.metrics.totalVisits}
                    </p>
                    <span className="mt-1 block text-xs text-[#6E4E44]">
                      {summary.metrics.uniqueSessions} unique visitor sessions
                    </span>
                  </div>
                </div>

                {/* Recent Orders + Device Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 rounded-3xl border border-pink-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display text-xl font-bold">
                        Recent Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="text-xs font-bold text-[#FF3B74] hover:underline"
                      >
                        Manage All →
                      </button>
                    </div>
                    <div className="space-y-3">
                      {summary.recentOrders.length === 0 ? (
                        <p className="text-sm text-[#6E4E44] py-6 text-center">
                          No orders placed yet.
                        </p>
                      ) : (
                        summary.recentOrders.map((order) => (
                          <div
                            key={order.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pink-50 bg-[#FFFBF5] p-3.5"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-display text-sm font-bold">
                                  {order.orderCode}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                    ORDER_STATUS_META[order.status].badgeClass
                                  }`}
                                >
                                  {ORDER_STATUS_META[order.status].label}
                                </span>
                              </div>
                              <p className="text-xs text-[#6E4E44] mt-0.5">
                                {order.customerName} • {order.items.length} item(s) •{" "}
                                {order.deliveryDate} ({order.deliverySlot})
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-display text-base font-bold text-[#2D1610]">
                                {formatINR(order.totalAmount)}
                              </span>
                              <a
                                href={buildAdminFollowUpWhatsAppUrl(
                                  order,
                                  settings?.storeName
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-xl bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1FB859]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                Follow Up
                              </a>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Visitor Device Breakdown */}
                  <div className="lg:col-span-4 rounded-3xl border border-pink-100 bg-white p-5 shadow-sm space-y-5">
                    <h2 className="font-display text-xl font-bold">
                      Visitor Devices
                    </h2>
                    <div className="space-y-3">
                      {[
                        {
                          label: "Mobile",
                          count: summary.metrics.mobileVisits,
                          icon: <Smartphone className="h-4 w-4 text-[#FF3B74]" />,
                          bar: "bg-[#FF3B74]",
                        },
                        {
                          label: "Desktop",
                          count: summary.metrics.desktopVisits,
                          icon: <Monitor className="h-4 w-4 text-[#7C5CFF]" />,
                          bar: "bg-[#7C5CFF]",
                        },
                        {
                          label: "Tablet",
                          count: summary.metrics.tabletVisits,
                          icon: <Tablet className="h-4 w-4 text-[#14B884]" />,
                          bar: "bg-[#14B884]",
                        },
                      ].map((row) => {
                        const pct =
                          summary.metrics.totalVisits > 0
                            ? Math.round(
                                (row.count / summary.metrics.totalVisits) * 100
                              )
                            : 0;
                        return (
                          <div key={row.label}>
                            <div className="flex items-center justify-between text-xs font-bold mb-1">
                              <span className="inline-flex items-center gap-1.5">
                                {row.icon}
                                {row.label}
                              </span>
                              <span>
                                {row.count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${row.bar}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-pink-50">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E6254] mb-2">
                        Quick Actions
                      </h3>
                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("products");
                            setEditingProduct(null);
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] py-2.5 text-xs font-bold text-white shadow-sm"
                        >
                          <Plus className="h-4 w-4" />
                          Add New Bakery Listing
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("settings")}
                          className="flex items-center justify-center gap-2 rounded-xl border border-pink-100 bg-[#FFFBF5] py-2.5 text-xs font-bold text-[#2D1610] hover:border-[#FF3B74]"
                        >
                          <Sparkles className="h-4 w-4 text-[#FFB800]" />
                          Update Logo / WhatsApp Number
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2: ORDERS MANAGEMENT */}
            {/* ============================================================ */}
            {activeTab === "orders" && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      Placed &amp; Confirmed Orders ({filteredOrders.length})
                    </h2>
                    <p className="text-xs text-[#6E4E44]">
                      Update status as you bake and follow up directly with
                      customers on WhatsApp.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E6254]" />
                    <input
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search Order ID, name, phone..."
                      className="w-full rounded-xl border-2 border-pink-100 bg-white pl-9 pr-4 py-2 text-xs focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-2">
                  {[
                    "ALL",
                    "PENDING_CONFIRMATION",
                    "CONFIRMED",
                    "BAKING",
                    "OUT_FOR_DELIVERY",
                    "COMPLETED",
                    "CANCELLED",
                  ].map((st) => {
                    const active = orderStatusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#2D1610] text-white"
                            : "bg-white border border-pink-100 text-[#6E4E44] hover:border-[#FF3B74]"
                        }`}
                      >
                        {st === "ALL"
                          ? "All Orders"
                          : ORDER_STATUS_META[st as OrderStatus].label}
                      </button>
                    );
                  })}
                </div>

                {/* Orders List */}
                <div className="space-y-4">
                  {filteredOrders.length === 0 ? (
                    <div className="rounded-3xl border-2 border-dashed border-pink-200 bg-white p-12 text-center text-sm text-[#6E4E44]">
                      No orders match this filter.
                    </div>
                  ) : (
                    filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-pink-50 pb-3.5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-lg font-bold">
                                {order.orderCode}
                              </span>
                              <span
                                className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                                  ORDER_STATUS_META[order.status].badgeClass
                                }`}
                              >
                                {ORDER_STATUS_META[order.status].label}
                              </span>
                              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-[#6E4E44]">
                                {order.fulfillmentType}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#6E4E44]">
                              Placed{" "}
                              {new Date(order.createdAt).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleOrderStatusChange(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="rounded-xl border-2 border-orange-100 bg-[#FFFBF5] px-3 py-2 text-xs font-bold focus:border-[#FF3B74] focus:outline-none"
                            >
                              {Object.entries(ORDER_STATUS_META).map(
                                ([key, meta]) => (
                                  <option key={key} value={key}>
                                    {meta.label}
                                  </option>
                                )
                              )}
                            </select>

                            <a
                              href={buildAdminFollowUpWhatsAppUrl(
                                order,
                                settings?.storeName
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1FB859]"
                            >
                              <MessageCircle className="h-4 w-4" />
                              WhatsApp Customer
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteOrder(order.id, order.orderCode)
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-100 text-rose-500 hover:bg-rose-50"
                              title="Delete order"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                          <div className="md:col-span-5 space-y-1.5">
                            <p className="font-bold text-[#2D1610] text-sm">
                              {order.customerName}
                            </p>
                            <p className="text-[#6E4E44]">
                              Phone: <strong>+{order.customerPhone}</strong>
                            </p>
                            {order.customerEmail && (
                              <p className="text-[#6E4E44]">
                                Email: {order.customerEmail}
                              </p>
                            )}
                            <p className="text-[#6E4E44]">
                              Schedule:{" "}
                              <strong>
                                {order.deliveryDate} ({order.deliverySlot})
                              </strong>
                            </p>
                            {order.deliveryAddress && (
                              <p className="text-[#6E4E44]">
                                Address: {order.deliveryAddress}
                              </p>
                            )}
                            {order.specialNotes && (
                              <p className="rounded-xl bg-amber-50 p-2 text-amber-900">
                                <strong>Customer Note:</strong>{" "}
                                {order.specialNotes}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-7 space-y-2">
                            <div className="rounded-2xl bg-[#FFFBF5] border border-pink-100 p-3 space-y-2">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-start justify-between gap-2 border-b border-pink-50 last:border-none pb-2 last:pb-0"
                                >
                                  <div>
                                    <p className="font-bold text-[#2D1610]">
                                      {item.productName} × {item.quantity}
                                    </p>
                                    <p className="text-[11px] text-[#6E4E44]">
                                      {item.variantLabel} • {item.dietary}
                                      {item.flavor ? ` • ${item.flavor}` : ""}
                                    </p>
                                    {item.cakeMessage && (
                                      <p className="text-[11px] font-semibold text-[#FF2E6B]">
                                        Cake Message: &ldquo;{item.cakeMessage}&rdquo;
                                      </p>
                                    )}
                                  </div>
                                  <span className="font-display font-bold text-sm">
                                    {formatINR(item.lineTotal)}
                                  </span>
                                </div>
                              ))}
                              <div className="flex justify-between pt-2 border-t border-pink-100 text-sm font-bold">
                                <span>
                                  Grand Total (Delivery:{" "}
                                  {order.deliveryFee === 0
                                    ? "FREE"
                                    : formatINR(order.deliveryFee)}
                                  )
                                </span>
                                <span className="font-display text-base text-[#FF2E6B]">
                                  {formatINR(order.totalAmount)}
                                </span>
                              </div>
                            </div>

                            {/* Baker Internal Notes */}
                            <div className="flex gap-2">
                              <input
                                defaultValue={order.adminNotes || ""}
                                onBlur={(e) => {
                                  if (e.target.value !== (order.adminNotes || "")) {
                                    handleOrderNotesSave(order.id, e.target.value);
                                  }
                                }}
                                placeholder="Internal baker notes (auto-saves on blur)..."
                                className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs focus:border-[#7C5CFF] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 3: PRODUCTS / LISTINGS & CATEGORIES CRUD */}
            {/* ============================================================ */}
            {activeTab === "products" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setListingsSubTab("items")}
                      className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition ${
                        listingsSubTab === "items"
                          ? "bg-[#2D1610] text-white shadow-sm"
                          : "bg-white border border-pink-100 text-[#6E4E44] hover:border-[#FF3B74]"
                      }`}
                    >
                      Bakery Items ({products.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setListingsSubTab("categories")}
                      className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition ${
                        listingsSubTab === "categories"
                          ? "bg-gradient-to-r from-[#7C5CFF] to-[#FF3B74] text-white shadow-sm"
                          : "bg-white border border-pink-100 text-[#6E4E44] hover:border-[#7C5CFF]"
                      }`}
                    >
                      Menu Categories ({categories.length})
                    </button>
                  </div>

                  {listingsSubTab === "items" && (
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#FF3B74]/25 hover:brightness-105"
                    >
                      <Plus className="h-4 w-4" />
                      Add New Listing
                    </button>
                  )}
                </div>

                {listingsSubTab === "categories" ? (
                  <CategoryManager
                    categories={categories}
                    products={products}
                    onChanged={(msg) => {
                      notify(msg);
                      loadAllData();
                    }}
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {products.map((product) => (
                    <div
                      key={product.id}
                      className={`rounded-3xl border bg-white p-4 shadow-sm flex flex-col gap-3 ${
                        product.isAvailable
                          ? "border-pink-100"
                          : "border-stone-200 opacity-70"
                      }`}
                    >
                      <div className="flex gap-3.5">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-20 w-20 rounded-2xl object-cover shrink-0 bg-pink-50"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="rounded-md bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-[#FF2E6B]">
                              {product.category}
                            </span>
                            {!product.isAvailable && (
                              <span className="rounded-md bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                                Hidden
                              </span>
                            )}
                          </div>
                          <h3 className="font-display mt-1 text-base font-bold truncate">
                            {product.name}
                          </h3>
                          <p className="font-display text-sm font-bold text-[#FF3B74]">
                            From {formatINR(product.basePrice)} •{" "}
                            <span className="text-xs font-sans text-[#6E4E44]">
                              {product.variants.length} size(s)
                            </span>
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-[#6E4E44] line-clamp-2 flex-1">
                        {product.description}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-pink-50">
                        <button
                          type="button"
                          onClick={() => handleToggleProductAvailability(product)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                            product.isAvailable
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {product.isAvailable ? (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Live
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Hidden
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(product)}
                            className="inline-flex items-center gap-1 rounded-xl border border-pink-100 bg-[#FFFBF5] px-3 py-1.5 text-xs font-bold text-[#2D1610] hover:border-[#FF3B74]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 text-rose-500 hover:bg-rose-50"
                            title="Delete listing"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 4: VISITORS, CUSTOMERS & CUSTOM INQUIRIES */}
            {/* ============================================================ */}
            {activeTab === "visitors" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {[
                      {
                        id: "customers",
                        label: `Customers (${customers.length})`,
                      },
                      {
                        id: "inquiries",
                        label: `Custom Inquiries (${inquiries.length})`,
                      },
                      {
                        id: "analytics",
                        label: `Visitor Logs (${visitors.length})`,
                      },
                    ].map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          setVisitorSubTab(
                            sub.id as "customers" | "inquiries" | "analytics"
                          )
                        }
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                          visitorSubTab === sub.id
                            ? "bg-[#7C5CFF] text-white shadow-sm"
                            : "bg-white border border-pink-100 text-[#6E4E44]"
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>

                  {visitorSubTab === "customers" && (
                    <div className="flex items-center gap-2">
                      <input
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Search customers..."
                        className="rounded-xl border border-pink-100 bg-white px-3.5 py-2 text-xs focus:border-[#7C5CFF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={exportCustomersCsv}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export CSV
                      </button>
                    </div>
                  )}
                </div>

                {/* Customers Table */}
                {visitorSubTab === "customers" && (
                  <div className="overflow-x-auto rounded-3xl border border-pink-100 bg-white shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-pink-100 bg-[#FFF5F8] text-[#8E6254] uppercase">
                        <tr>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Contact</th>
                          <th className="px-4 py-3">Address</th>
                          <th className="px-4 py-3">Orders</th>
                          <th className="px-4 py-3">Total Spent</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-pink-50">
                        {filteredCustomers.map((c) => (
                          <tr key={c.id} className="hover:bg-[#FFFBF5]">
                            <td className="px-4 py-3 font-bold text-[#2D1610]">
                              {c.name}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold">+{c.phone}</div>
                              {c.email && (
                                <div className="text-[#8E6254]">{c.email}</div>
                              )}
                            </td>
                            <td className="px-4 py-3 max-w-xs truncate text-[#6E4E44]">
                              {c.address || "—"}
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {c.totalOrders}
                            </td>
                            <td className="px-4 py-3 font-display font-bold text-[#FF2E6B]">
                              {formatINR(c.totalSpent)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <a
                                href={`https://wa.me/${sanitizePhoneForWhatsApp(
                                  c.phone
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1 text-[11px] font-bold text-white"
                              >
                                <MessageCircle className="h-3 w-3" />
                                Chat
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Custom Cake Inquiries */}
                {visitorSubTab === "inquiries" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-display text-base font-bold">
                              {inq.occasion} — {inq.name}
                            </h4>
                            <p className="text-xs text-[#6E4E44]">
                              +{inq.phone}
                              {inq.eventDate ? ` • Event: ${inq.eventDate}` : ""}
                            </p>
                          </div>
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              handleInquiryStatusChange(
                                inq.id,
                                e.target.value as InquiryStatus
                              )
                            }
                            className="rounded-xl border border-purple-200 bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-800"
                          >
                            {["NEW", "CONTACTED", "QUOTED", "CONVERTED", "CLOSED"].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                          <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-emerald-700">
                            {inq.dietary}
                          </span>
                          {inq.servings && (
                            <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-amber-800">
                              {inq.servings}
                            </span>
                          )}
                          {inq.budget && (
                            <span className="rounded-lg bg-pink-50 px-2 py-0.5 text-[#FF2E6B]">
                              {inq.budget}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#2D1610] bg-[#FFFBF5] rounded-xl p-3 border border-pink-50">
                          {inq.message}
                        </p>

                        <a
                          href={`https://wa.me/${sanitizePhoneForWhatsApp(
                            inq.phone
                          )}?text=${encodeURIComponent(
                            `Hi ${inq.name}! This is ${
                              settings?.storeName || "Unbox Cravings - by Meenu's Kitchen"
                            } replying to your custom ${inq.occasion} cake inquiry!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Reply on WhatsApp
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {/* Visitor Analytics Logs */}
                {visitorSubTab === "analytics" && (
                  <div className="overflow-x-auto rounded-3xl border border-pink-100 bg-white shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-pink-100 bg-[#F5F3FF] text-[#6D28D9] uppercase">
                        <tr>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3">Page</th>
                          <th className="px-4 py-3">Device</th>
                          <th className="px-4 py-3">Browser</th>
                          <th className="px-4 py-3">Screen</th>
                          <th className="px-4 py-3">Referrer</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {visitors.map((v) => (
                          <tr key={v.id} className="hover:bg-[#FFFBF5]">
                            <td className="px-4 py-2.5 text-[#6E4E44]">
                              {new Date(v.createdAt).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="px-4 py-2.5 font-mono font-bold">
                              {v.path}
                            </td>
                            <td className="px-4 py-2.5 font-bold">
                              {v.deviceType}
                            </td>
                            <td className="px-4 py-2.5">{v.browser}</td>
                            <td className="px-4 py-2.5 text-[#6E4E44]">
                              {v.screenSize || "—"}
                            </td>
                            <td className="px-4 py-2.5 max-w-xs truncate text-[#6E4E44]">
                              {v.referrer || "Direct"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 5: STORE SETTINGS & SECURITY */}
            {/* ============================================================ */}
            {activeTab === "settings" && settings && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveSettings}
                  className="lg:col-span-7 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm space-y-4"
                >
                  <h2 className="font-display text-2xl font-bold">
                    Store, Logo &amp; WhatsApp Settings
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Business Name
                      </label>
                      <input
                        value={settings.storeName}
                        onChange={(e) =>
                          setSettings({ ...settings, storeName: e.target.value })
                        }
                        className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Business WhatsApp Number (with country code)
                      </label>
                      <input
                        value={settings.whatsappNumber}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            whatsappNumber: e.target.value,
                          })
                        }
                        placeholder="917349091461"
                        className="w-full rounded-xl border-2 border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 text-sm font-bold focus:border-[#25D366] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Custom Logo URL (Default: /images/logo.png)
                    </label>
                    <input
                      value={settings.logoUrl || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, logoUrl: e.target.value })
                      }
                      placeholder="/images/logo.png or https://..."
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Tagline
                    </label>
                    <input
                      value={settings.tagline}
                      onChange={(e) =>
                        setSettings({ ...settings, tagline: e.target.value })
                      }
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Top Announcement Banner Text
                    </label>
                    <input
                      value={settings.announcementText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          announcementText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Delivery Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settings.deliveryFee}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            deliveryFee: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Free Delivery Above (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settings.freeDeliveryAbove}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            freeDeliveryAbove: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Store Address (Optional — leave blank to hide)
                      </label>
                      <input
                        value={settings.storeAddress}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            storeAddress: e.target.value,
                          })
                        }
                        placeholder="Add address later when ready"
                        className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                        Opening Hours
                      </label>
                      <input
                        value={settings.storeHours}
                        onChange={(e) =>
                          setSettings({ ...settings, storeHours: e.target.value })
                        }
                        className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Instagram Handle
                    </label>
                    <input
                      value={settings.instagramHandle}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          instagramHandle: e.target.value,
                        })
                      }
                      placeholder="@_meenus_kitchen_"
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#FF3B74] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF3B74] to-[#FF7A59] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-105 disabled:opacity-60"
                  >
                    {savingSettings && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Save Store Settings
                  </button>
                </form>

                {/* Change Admin Password */}
                <form
                  onSubmit={handlePasswordChange}
                  className="lg:col-span-5 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm space-y-4 h-fit"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-5 w-5 text-[#7C5CFF]" />
                    <h2 className="font-display text-xl font-bold">
                      Admin Security
                    </h2>
                  </div>
                  <p className="text-xs text-[#6E4E44]">
                    Update your login password before launching publicly on Vercel.
                  </p>

                  {passwordMsg && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                        passwordMsg.type === "ok"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {passwordMsg.text}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      Current Password
                    </label>
                    <input
                      required
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#7C5CFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6E4E44] mb-1">
                      New Password (min 8 chars)
                    </label>
                    <input
                      required
                      minLength={8}
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border-2 border-orange-100 px-3.5 py-2.5 text-sm focus:border-[#7C5CFF] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-[#7C5CFF] py-3 text-sm font-bold text-white hover:bg-[#6A4AE8] transition"
                  >
                    Update Admin Password
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </main>

      {/* Product Create/Edit Modal */}
      {editingProduct !== undefined && (
        <ProductEditorModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSaved={() => {
            notify(
              editingProduct ? "Listing updated!" : "New listing added to menu!"
            );
            loadAllData();
          }}
        />
      )}

      {/* Admin Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-pop-in">
          <div className="flex items-center gap-2 rounded-2xl bg-[#2D1610] px-4 py-3 text-xs font-bold text-white shadow-xl">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#14B884]">
              <Check className="h-3 w-3 text-white" />
            </span>
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
