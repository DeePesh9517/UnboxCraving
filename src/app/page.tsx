import React from "react";
import { getStoreSetting, listCategories, listProducts } from "@/lib/data-store";
import { StorefrontApp } from "@/components/StorefrontApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([
    listProducts({ includeUnavailable: false }),
    listCategories({ includeInactive: false }),
    getStoreSetting(),
  ]);

  return (
    <StorefrontApp
      initialProducts={products}
      initialCategories={categories}
      settings={settings}
    />
  );
}
