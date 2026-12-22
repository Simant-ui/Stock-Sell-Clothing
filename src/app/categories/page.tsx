import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Sparkles, Layers, ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "All Categories & Collections | Stock Sell Clothing",
  description: "Browse all ladies couture categories: dresses, co-ord sets, tops, and trousers.",
};

export default async function CategoriesPage() {
  const categories = await prisma.productCategory
    .findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    })
    .catch(() => []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Categories" }]} />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-[#E5E5E5] gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#292929]">
              Stock Sell Clothing Couture
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111] mt-1">
              All Categories & Collections
            </h1>
            <p className="text-sm text-[#666666] mt-1">
              Browse our complete catalog of handcrafted ladies fashion and timeless staples.
            </p>
          </div>
          <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#E8DED2] text-[#111111] border border-[#E5E5E5] self-start sm:self-auto">
            {categories.length} Collections
          </span>
        </div>
      </div>

      {/* Grid of Categories */}
      {categories.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8DED2] text-[#111111] flex items-center justify-center mx-auto mb-4">
            <Layers className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-[#111111]">No categories found</h3>
          <p className="text-xs text-[#666666] mt-1">Categories will appear here once created.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative rounded-3xl overflow-hidden aspect-[3/4] bg-[#E8DED2] shadow-xs hover:shadow-lg transition-all duration-500 border border-[#E5E5E5] flex flex-col justify-end p-6"
            >
              {/* Background Image */}
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              ) : (
                <div className="absolute inset-0 bg-[#E8DED2] flex items-center justify-center text-[#111111]">
                  <Sparkles className="w-12 h-12" />
                </div>
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/85 via-[#171717]/25 to-transparent group-hover:from-[#171717]/90 transition-colors" />

              {/* Content */}
              <div className="relative z-10 space-y-1.5 text-[#F8F5F0]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E8DED2]">
                  {cat._count?.products ?? 0} {cat._count?.products === 1 ? "design" : "designs"}
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#F8F5F0] group-hover:text-[#E8DED2] transition-colors">
                  {cat.name}
                </h3>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8F5F0]/90 group-hover:text-[#E8DED2] group-hover:translate-x-1 transition-all">
                    Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
