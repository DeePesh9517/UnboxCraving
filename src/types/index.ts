export interface Category {
  id: string;
  name: string;
  slug: string;
  colorFrom: string;
  colorTo: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  label: string;
  weight: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  shortTag?: string | null;
  basePrice: number;
  imageUrl: string;
  egglessAvailable: boolean;
  eggAvailable: boolean;
  customMessageAllowed: boolean;
  variants: ProductVariant[];
  flavors: string[];
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  imageUrl: string;
  variantLabel: string;
  variantWeight: string;
  dietary: "Eggless" | "With Egg";
  flavor: string;
  cakeMessage: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "BAKING"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  PENDING_CONFIRMATION: {
    label: "Pending WhatsApp",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    dotClass: "bg-sky-500",
  },
  BAKING: {
    label: "Baking Fresh",
    badgeClass: "bg-pink-100 text-pink-800 border-pink-200",
    dotClass: "bg-pink-500",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
    dotClass: "bg-violet-500",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200",
    dotClass: "bg-rose-500",
  },
};

export interface OrderItem {
  id: string;
  orderId: string;
  productId?: string | null;
  productName: string;
  variantLabel: string;
  dietary: string;
  flavor?: string | null;
  cakeMessage?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  fulfillmentType: "DELIVERY" | "PICKUP";
  deliveryAddress?: string | null;
  deliveryDate: string;
  deliverySlot: string;
  specialNotes?: string | null;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  whatsappSent: boolean;
  adminNotes?: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus = "NEW" | "CONTACTED" | "QUOTED" | "CONVERTED" | "CLOSED";

export interface Inquiry {
  id: string;
  customerId?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  occasion: string;
  eventDate?: string | null;
  servings?: string | null;
  flavorPreference?: string | null;
  dietary: string;
  budget?: string | null;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface VisitorLog {
  id: string;
  sessionId: string;
  path: string;
  deviceType: "Mobile" | "Tablet" | "Desktop";
  browser: string;
  referrer?: string | null;
  screenSize?: string | null;
  userAgent?: string | null;
  createdAt: string;
}

export interface StoreSetting {
  id: string;
  storeName: string;
  tagline: string;
  logoUrl?: string | null;
  whatsappNumber: string;
  instagramHandle: string;
  announcementText: string;
  storeAddress: string;
  storeHours: string;
  deliveryFee: number;
  freeDeliveryAbove: number;
  updatedAt: string;
}

export interface AdminSession {
  adminId: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

export interface DashboardSummary {
  storageMode: "postgresql" | "local-dev";
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    confirmedOrders: number;
    completedOrders: number;
    totalProducts: number;
    activeProducts: number;
    totalCustomers: number;
    newInquiries: number;
    totalVisits: number;
    uniqueSessions: number;
    mobileVisits: number;
    desktopVisits: number;
    tabletVisits: number;
  };
  recentOrders: Order[];
  topPages: { path: string; count: number }[];
}

export const BAKERY_CATEGORIES = [
  "Celebration Cakes",
  "Bento & Mini Cakes",
  "Cupcakes",
  "Brownies & Blondies",
  "Cheesecakes",
  "Gift Hampers",
] as const;

export const CATEGORY_COLOR_PRESETS = [
  { label: "Berry Pink", from: "#FF3B74", to: "#FF6B9D" },
  { label: "Lavender Pop", from: "#7C5CFF", to: "#A78BFA" },
  { label: "Sunny Mango", from: "#FFB800", to: "#FF8A00" },
  { label: "Belgian Cocoa", from: "#8B4513", to: "#C26A3D" },
  { label: "Sunset Coral", from: "#F59E0B", to: "#EC4899" },
  { label: "Pistachio Mint", from: "#14B884", to: "#0EA5E9" },
] as const;

export const DELIVERY_SLOTS = [
  "10:00 AM – 12:00 PM",
  "12:00 PM – 3:00 PM",
  "3:00 PM – 6:00 PM",
  "6:00 PM – 9:00 PM",
] as const;
