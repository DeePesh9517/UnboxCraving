import type { Category, Product, StoreSetting, Customer, Order, Inquiry } from "@/types";

export const DEFAULT_CATEGORIES: Omit<Category, "id" | "createdAt" | "updatedAt">[] = [
  {
    name: "Celebration Cakes",
    slug: "celebration-cakes",
    colorFrom: "#FF3B74",
    colorTo: "#FF6B9D",
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Bento & Mini Cakes",
    slug: "bento-mini-cakes",
    colorFrom: "#7C5CFF",
    colorTo: "#A78BFA",
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Cupcakes",
    slug: "cupcakes",
    colorFrom: "#FFB800",
    colorTo: "#FF8A00",
    isActive: true,
    sortOrder: 3,
  },
  {
    name: "Brownies & Blondies",
    slug: "brownies-blondies",
    colorFrom: "#8B4513",
    colorTo: "#C26A3D",
    isActive: true,
    sortOrder: 4,
  },
  {
    name: "Cheesecakes",
    slug: "cheesecakes",
    colorFrom: "#F59E0B",
    colorTo: "#EC4899",
    isActive: true,
    sortOrder: 5,
  },
  {
    name: "Gift Hampers",
    slug: "gift-hampers",
    colorFrom: "#14B884",
    colorTo: "#0EA5E9",
    isActive: true,
    sortOrder: 6,
  },
];

export const DEFAULT_STORE_SETTING: Omit<StoreSetting, "updatedAt"> = {
  id: "default",
  storeName: "Unbox Cravings - by Meenu's Kitchen",
  tagline: "Unwrap. Indulge. Repeat. — Handcrafted Happiness, Baked Fresh Daily",
  logoUrl: "/images/logo.png",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917349091461",
  instagramHandle: "@_meenus_kitchen_",
  announcementText:
    "100% Pure Eggless Bakery! Freshly baked to order • Same-day delivery on signature cakes ordered before 2 PM • Free delivery above ₹1,499",
  storeAddress: "",
  storeHours: "Tue – Sun: 10:00 AM – 9:00 PM",
  deliveryFee: 79,
  freeDeliveryAbove: 1499,
};

export const PLACEHOLDER_PRODUCTS: Omit<Product, "id" | "createdAt" | "updatedAt">[] = [
  {
    slug: "berry-bliss-celebration-cake",
    name: "Berry Bliss Celebration Cake",
    category: "Celebration Cakes",
    description:
      "Fluffy vanilla bean sponge layered with house-made strawberry compote, airy chantilly cream, a glossy pink berry drip, and fresh seasonal berries.",
    shortTag: "Bestseller",
    basePrice: 849,
    imageUrl: "/images/products/cake-berry.jpg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "500g (Serves 4-6)", weight: "500g", price: 849 },
      { label: "1 kg (Serves 8-12)", weight: "1 kg", price: 1549 },
      { label: "2 kg (Party Tier)", weight: "2 kg", price: 2999 },
    ],
    flavors: ["Strawberry Chantilly", "Mixed Berry Vanilla", "Raspberry White Chocolate"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 1,
  },
  {
    slug: "belgian-truffle-decadence",
    name: "Belgian Truffle Decadence",
    category: "Celebration Cakes",
    description:
      "Rich 54% Belgian dark chocolate sponge drenched in silky chocolate ganache, finished with mirror glaze drips, cocoa truffles, and delicate gold leaf.",
    shortTag: "Chef's Special",
    basePrice: 899,
    imageUrl: "/images/products/cake-chocolate.svg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "500g (Serves 4-6)", weight: "500g", price: 899 },
      { label: "1 kg (Serves 8-12)", weight: "1 kg", price: 1649 },
      { label: "2 kg (Party Tier)", weight: "2 kg", price: 3149 },
    ],
    flavors: ["Dark Belgian Truffle", "Hazelnut Ferrero Crunch", "Mocha Espresso Ganache"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 2,
  },
  {
    slug: "sunshine-alphonso-mango-cake",
    name: "Sunshine Alphonso Mango Cake",
    category: "Celebration Cakes",
    description:
      "Bright tropical sponge infused with real Ratnagiri Alphonso mango puree, light whipped mascarpone frosting, and hand-carved fresh mango rosettes.",
    shortTag: "Seasonal Hit",
    basePrice: 799,
    imageUrl: "/images/products/cake-mango.svg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "500g (Serves 4-6)", weight: "500g", price: 799 },
      { label: "1 kg (Serves 8-12)", weight: "1 kg", price: 1499 },
      { label: "2 kg (Party Tier)", weight: "2 kg", price: 2899 },
    ],
    flavors: ["Alphonso Mango Cream", "Mango Passionfruit", "Mango Coconut Swirl"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 3,
  },
  {
    slug: "pastel-korean-bento-cake",
    name: "Pastel Korean Bento Mini Cake",
    category: "Bento & Mini Cakes",
    description:
      "Adorable 4-inch personal celebration cake packed in an eco lunchbox with dreamy pastel buttercream piping, rainbow sprinkles, and your custom short note.",
    shortTag: "Trending",
    basePrice: 449,
    imageUrl: "/images/products/cake-bento.jpg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "300g Mini Bento (Serves 2)", weight: "300g", price: 449 },
      { label: "Bento + 2 Cupcakes Combo", weight: "500g Combo", price: 699 },
    ],
    flavors: ["Red Velvet Cream Cheese", "Belgian Chocolate", "Blueberry Vanilla", "Lotus Biscoff"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 4,
  },
  {
    slug: "rainbow-swirl-cupcake-box",
    name: "Rainbow Swirl Gourmet Cupcakes",
    category: "Cupcakes",
    description:
      "An irresistible pastel box of freshly piped cupcakes featuring strawberry swirl, roasted pistachio, dark chocolate fudge, mango cream, blueberry lavender, and red velvet.",
    shortTag: "Party Favourite",
    basePrice: 499,
    imageUrl: "/images/products/cupcakes-box.jpg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "Box of 4 Cupcakes", weight: "4 pcs", price: 499 },
      { label: "Box of 6 Cupcakes", weight: "6 pcs", price: 699 },
      { label: "Box of 12 Party Pack", weight: "12 pcs", price: 1299 },
    ],
    flavors: ["Assorted Rainbow Box", "All Chocolate Fudge", "Berry & Red Velvet Mix"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 5,
  },
  {
    slug: "gooey-hazelnut-fudge-brownies",
    name: "Gooey Hazelnut Fudge Brownies",
    category: "Brownies & Blondies",
    description:
      "Crinkly-top dark chocolate brownies baked to fudgy perfection, generously topped with roasted hazelnuts, Belgian chocolate drizzle, and salted caramel.",
    shortTag: "100% Eggless",
    basePrice: 429,
    imageUrl: "/images/products/brownies-stack.svg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: false,
    variants: [
      { label: "Box of 4 Brownies", weight: "4 pcs", price: 429 },
      { label: "Box of 6 Brownies", weight: "6 pcs", price: 599 },
      { label: "Brownie Slab (500g)", weight: "500g", price: 749 },
    ],
    flavors: ["Hazelnut Nutella", "Salted Caramel Walnut", "Triple Chocolate Overload"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 6,
  },
  {
    slug: "lotus-biscoff-baked-cheesecake",
    name: "Lotus Biscoff Baked Cheesecake",
    category: "Cheesecakes",
    description:
      "Velvety New York-style baked cheesecake set on a caramelized spiced biscuit crust, crowned with warm Lotus Biscoff spread, whipped cream swirls, and crunchy cookies.",
    shortTag: "Signature",
    basePrice: 999,
    imageUrl: "/images/products/cheesecake-biscoff.svg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "500g Cheesecake (Serves 5)", weight: "500g", price: 999 },
      { label: "1 kg Celebration Cheesecake", weight: "1 kg", price: 1849 },
      { label: "Tasting Box (2 Slices)", weight: "2 slices", price: 449 },
    ],
    flavors: ["Lotus Biscoff Caramel", "Blueberry Compote", "Nutella Hazelnut"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 7,
  },
  {
    slug: "unbox-joy-celebration-hamper",
    name: "Unbox Joy Celebration Gift Hamper",
    category: "Gift Hampers",
    description:
      "Our signature ribbon-tied pastel gift box packed with 4 French macarons, 2 Belgian fudge brownies, 4 gourmet cookies, and a layered berry cake jar — ready to gift!",
    shortTag: "Gift Ready",
    basePrice: 1199,
    imageUrl: "/images/products/hamper-box.svg",
    egglessAvailable: true,
    eggAvailable: false,
    customMessageAllowed: true,
    variants: [
      { label: "Classic Treat Box", weight: "Standard", price: 1199 },
      { label: "Grand Celebration Hamper", weight: "Deluxe", price: 1899 },
    ],
    flavors: ["Signature Assorted", "All Chocolate Lovers", "Pastel Berry Edition"],
    isFeatured: true,
    isAvailable: true,
    sortOrder: 8,
  },
];

export const SAMPLE_CUSTOMERS: Omit<Customer, "id" | "createdAt" | "updatedAt">[] = [
  {
    name: "Aanya Sharma",
    phone: "919845012345",
    email: "aanya.sharma@example.com",
    address: "42 Parkview Residency, Koramangala 4th Block, Bengaluru",
    notes: "Prefers 100% Eggless cakes with less sugar",
    totalOrders: 2,
    totalSpent: 2248,
    lastOrderAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    name: "Rohan Verma",
    phone: "919900112233",
    email: "rohan.v@example.com",
    address: "18 Palm Meadows, Whitefield, Bengaluru",
    notes: "Regular weekend brownie & hamper buyer",
    totalOrders: 1,
    totalSpent: 1199,
    lastOrderAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const SAMPLE_ORDERS_TEMPLATE: Array<{
  orderCode: string;
  customerPhone: string;
  customerName: string;
  customerEmail: string;
  fulfillmentType: "DELIVERY" | "PICKUP";
  deliveryAddress: string;
  deliveryDate: string;
  deliverySlot: string;
  specialNotes: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: Order["status"];
  items: Array<{
    productName: string;
    variantLabel: string;
    dietary: string;
    flavor: string;
    cakeMessage: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
}> = [
  {
    orderCode: "UC-261208-1024",
    customerPhone: "919845012345",
    customerName: "Aanya Sharma",
    customerEmail: "aanya.sharma@example.com",
    fulfillmentType: "DELIVERY",
    deliveryAddress: "42 Parkview Residency, Koramangala 4th Block, Bengaluru",
    deliveryDate: "2026-12-09",
    deliverySlot: "3:00 PM – 6:00 PM",
    specialNotes: "Please pack candles and a birthday knife!",
    subtotal: 1549,
    deliveryFee: 0,
    totalAmount: 1549,
    status: "CONFIRMED",
    items: [
      {
        productName: "Berry Bliss Celebration Cake",
        variantLabel: "1 kg (Serves 8-12)",
        dietary: "Eggless",
        flavor: "Strawberry Chantilly",
        cakeMessage: "Happy Birthday Meera!",
        unitPrice: 1549,
        quantity: 1,
        lineTotal: 1549,
      },
    ],
  },
  {
    orderCode: "UC-261208-1089",
    customerPhone: "919900112233",
    customerName: "Rohan Verma",
    customerEmail: "rohan.v@example.com",
    fulfillmentType: "PICKUP",
    deliveryAddress: "",
    deliveryDate: "2026-12-08",
    deliverySlot: "6:00 PM – 9:00 PM",
    specialNotes: "Will pick up around 6:30 PM",
    subtotal: 1199,
    deliveryFee: 0,
    totalAmount: 1199,
    status: "PENDING_CONFIRMATION",
    items: [
      {
        productName: "Unbox Joy Celebration Gift Hamper",
        variantLabel: "Classic Treat Box",
        dietary: "Eggless",
        flavor: "Signature Assorted",
        cakeMessage: "Congrats on the new home!",
        unitPrice: 1199,
        quantity: 1,
        lineTotal: 1199,
      },
    ],
  },
];

export const SAMPLE_INQUIRIES: Omit<Inquiry, "id" | "customerId" | "createdAt">[] = [
  {
    name: "Priya Nair",
    phone: "919811223344",
    email: "priya.nair@example.com",
    occasion: "1st Birthday Party",
    eventDate: "2026-12-20",
    servings: "35-40 guests",
    flavorPreference: "Belgian Chocolate & Strawberry",
    dietary: "Eggless",
    budget: "₹4,500 – ₹6,000",
    message: "Looking for a colourful 2-tier pastel rainbow theme cake with matching cupcakes!",
    status: "NEW",
  },
];
