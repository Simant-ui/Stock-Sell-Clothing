import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import Link from "next/link";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.productCategory
    .findUnique({
      where: { slug },
      select: { name: true, image: true },
    })
    .catch(() => null);
  if (!category) return { title: "Category Not Found | Stock Sell Clothing", robots: { index: false } };

  const title = `${category.name} | Shop Online in Nepal | Stock Sell Clothing`;
  const description = `Shop ${category.name} at Stock Sell Clothing. Fast delivery across Nepal, Fonepay and cash on delivery.`;
  const images = category.image ? [category.image] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { type: "website", title, description, url: `/category/${slug}`, images },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;

  const category = await prisma.productCategory
    .findUnique({
      where: { slug },
    })
    .catch(() => null);

  if (!category) {
    notFound();
  }

  const products = await prisma.product
    .findMany({
      where: { categoryId: category.id },
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })
    .catch(() => []);

  const productList: ProductData[] = products.map((p) => ({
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Category Header with Breadcrumb */}
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: "Categories", href: "/categories" },
            { label: category.name },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E5E5E5] gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#292929]">
              Stock Sell Clothing Collection
            </span>
            <h1 className="text-3xl font-serif font-bold text-[#111111] mt-1">
              {category.name}
            </h1>
            <p className="text-xs text-[#666666] mt-1">
              Showing {productList.length} handcrafted pieces
            </p>
          </div>
        </div>
      </div>

      {/* Grid */}
      {productList.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8DED2] text-[#111111] flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-[#111111]">No products found in this category</h3>
          <p className="text-xs text-[#666666] mt-1 max-w-sm mx-auto">
            We are currently crafting new designs for this collection. Please check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {productList.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
