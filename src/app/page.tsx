import React from "react";
import { getStoreSetting, listProducts } from "@/lib/data-store";
import { StorefrontApp } from "@/components/StorefrontApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    listProducts({ includeUnavailable: false }),
    getStoreSetting(),
  ]);

  return <StorefrontApp initialProducts={products} settings={settings} />;
}
