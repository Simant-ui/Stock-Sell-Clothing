import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ProductData } from "@/components/ProductCard";
import { ProductsListingClient, CategoryOption } from "./ProductsListingClient";
import type { Metadata } from "next";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Shop All Styles & Search Catalog | Stock Sell Clothing",
  description:
    "Explore our complete couture catalog. Filter dresses, co-ords, tops, and trousers by category and price range.",
};

export default async function ProductsPage() {
  const [categoriesData, productsData] = await Promise.all([
    prisma.productCategory
      .findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { products: true },
          },
        },
      })
      .catch(() => []),
    prisma.product
      .findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
      })
      .catch(() => []),
  ]);

  const categories: CategoryOption[] = categoriesData.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    count: cat._count?.products ?? 0,
  }));

  const products: ProductData[] = productsData.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    offerPrice: p.offerPrice ? Number(p.offerPrice) : null,
    sku: p.sku,
    quantity: p.quantity,
    description: p.description,
    colors: (p.colors as any) || [],
    category: p.category,
  }));

  // Calculate min & max catalog prices dynamically
  let minCatalogPrice = 0;
  let maxCatalogPrice = 10000;

  if (products.length > 0) {
    const prices = products.map((p) => Number(p.offerPrice || p.price));
    minCatalogPrice = Math.floor(Math.min(...prices));
    maxCatalogPrice = Math.ceil(Math.max(...prices));
  }

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-stone-400">
          Loading catalog...
        </div>
      }
    >
      <ProductsListingClient
        initialProducts={products}
        categories={categories}
        minCatalogPrice={minCatalogPrice}
        maxCatalogPrice={maxCatalogPrice}
      />
    </Suspense>
  );
}
