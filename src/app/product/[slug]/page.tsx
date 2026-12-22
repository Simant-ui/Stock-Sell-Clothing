import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductData } from "@/components/ProductCard";
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, description: true, colors: true },
  });

  if (!product) return { title: "Product Not Found | Stock Sell Clothing", robots: { index: false } };

  const title = `${product.name} | Stock Sell Clothing Ladies Couture`;
  const description = product.description.slice(0, 160);
  const images = productImages(product.colors).slice(0, 4);

  return {
    title,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: { type: "website", title, description, url: `/product/${slug}`, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

function productImages(colors: unknown): string[] {
  if (!Array.isArray(colors)) return [];
  return colors.flatMap((c) => (Array.isArray(c?.images) ? c.images : [])).filter(Boolean);
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Fetch related products of the same category
  const related = product.categoryId
    ? await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })
    : [];

  const productData: ProductData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    offerPrice: product.offerPrice ? Number(product.offerPrice) : null,
    sku: product.sku,
    quantity: product.quantity,
    description: product.description,
    colors: (product.colors as any) || [],
    category: product.category,
  };

  const relatedData: ProductData[] = related.map((p) => ({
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: productImages(product.colors).map((u) => new URL(u, SITE_URL).toString()),
    category: product.category?.name,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: "NPR",
      price: Number(product.offerPrice ?? product.price),
      availability:
        product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient product={productData} relatedProducts={relatedData} />
    </>
  );
}
