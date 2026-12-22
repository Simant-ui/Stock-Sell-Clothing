import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Sparkles, ArrowRight, Heart, Star } from "lucide-react";

export const revalidate = 0; // Fresh content

interface HomepageSectionConfig {
  sectionName: string;
  productIds: string[];
}

export default async function HomePage() {
  // Fetch settings & categories (gracefully fall back if DB is not yet configured)
  const [settings, categories, allProducts] = await Promise.all([
    prisma.settings.findFirst().catch(() => null),
    prisma.productCategory
      .findMany({
        where: { showOnHomepage: true },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []),
    prisma.product
      .findMany({
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

  // Convert products into a lookup map
  const productMap = new Map<string, ProductData>();
  allProducts.forEach((p) => {
    productMap.set(p.id, {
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
    });
  });

  // Extract sections from settings or use fallback
  const rawSections = (settings?.homepageSections as any) as HomepageSectionConfig[] | undefined;
  const sections: { sectionName: string; products: ProductData[] }[] = [];

  if (Array.isArray(rawSections) && rawSections.length > 0) {
    for (const sec of rawSections) {
      const sectionProducts: ProductData[] = [];
      for (const pid of sec.productIds || []) {
        const prod = productMap.get(pid);
        if (prod) sectionProducts.push(prod);
      }
      if (sectionProducts.length > 0) {
        sections.push({
          sectionName: sec.sectionName,
          products: sectionProducts,
        });
      }
    }
  }

  // If no dynamic sections are populated, fallback to category groups
  if (sections.length === 0 && allProducts.length > 0) {
    sections.push({
      sectionName: "Featured Collection",
      products: Array.from(productMap.values()).slice(0, 8),
    });
  }

  return (
    <div className="space-y-16 pb-20 bg-[#F8F5F0]">
      {/* Vintage Boutique Hero Section */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#E8DED2]/80 via-[#F8F5F0] to-[#F8F5F0] pt-16 pb-16 lg:pt-24 lg:pb-24 border-b border-[#E5E5E5]/70">
        {/* Subtle vintage floral & ribbon SVG decorative accents */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {/* Soft blush aura */}
          <div className="hero-blob absolute -top-24 left-[6%] w-[380px] h-[380px] rounded-full bg-[#E8DED2]/70 blur-3xl" />
          <div className="hero-blob hero-blob-b absolute -top-20 right-[4%] w-[420px] h-[420px] rounded-full bg-[#E5E5E5]/45 blur-3xl" />

          {/* Subtle delicate botanical corner flourishes */}
          <svg
            className="hidden sm:block absolute top-6 left-6 w-40 h-40 text-[#A89B8C]/50"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M16 144C20 96 48 52 104 24" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M40 94C24 88 18 74 20 62C34 66 44 76 40 94Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
            <path d="M56 70C52 54 60 40 74 36C74 50 68 62 56 70Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
            <path d="M74 54C88 58 100 54 108 42C96 36 82 40 74 54Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1" />
            <circle cx="104" cy="24" r="3.5" fill="currentColor" fillOpacity="0.45" />
            <circle cx="24" cy="116" r="2.5" fill="currentColor" fillOpacity="0.35" />
            <path d="M12 12H58M12 12V58" stroke="#E5E5E5" strokeWidth="1" />
          </svg>
          <svg
            className="hidden sm:block absolute bottom-6 right-6 w-40 h-40 text-[#A89B8C]/50 rotate-180"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M16 144C20 96 48 52 104 24" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M40 94C24 88 18 74 20 62C34 66 44 76 40 94Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
            <path d="M56 70C52 54 60 40 74 36C74 50 68 62 56 70Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
            <path d="M74 54C88 58 100 54 108 42C96 36 82 40 74 54Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1" />
            <circle cx="104" cy="24" r="3.5" fill="currentColor" fillOpacity="0.45" />
            <circle cx="24" cy="116" r="2.5" fill="currentColor" fillOpacity="0.35" />
            <path d="M12 12H58M12 12V58" stroke="#E5E5E5" strokeWidth="1" />
          </svg>

          {/* Subtle dot grain */}
          <div
            className="absolute inset-0 opacity-[0.28]"
            style={{
              backgroundImage: "radial-gradient(rgba(168,155,140,0.22) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            }}
          />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="hero-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF]/90 border border-[#E5E5E5] text-[#292929] text-[11px] font-medium uppercase tracking-[0.2em] mb-6">
            <span>Timeless Boutique Couture</span>
          </div>

          <h1 className="hero-rise text-6xl sm:text-7xl lg:text-8xl font-script font-normal text-[#111111] leading-[1.08] tracking-normal">
            Stock Sell Clothing
          </h1>

          {/* Vintage ribbon-inspired ornamental divider */}
          <div className="hero-rise mt-4 flex items-center justify-center gap-3" style={{ animationDelay: "0.12s" }}>
            <span className="h-px w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#A89B8C]" />
            <svg width="26" height="12" viewBox="0 0 26 12" fill="none" className="text-[#A89B8C]">
              <path d="M13 6C10 2 5 1 2 6C5 11 10 10 13 6ZM13 6C16 2 21 1 24 6C21 11 16 10 13 6Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.2" />
              <circle cx="13" cy="6" r="2" fill="#292929" />
            </svg>
            <span className="h-px w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#A89B8C]" />
          </div>

          <p
            className="hero-rise mt-5 text-base sm:text-xl font-serif italic text-[#171717]/90 tracking-wide max-w-xl mx-auto"
            style={{ animationDelay: "0.24s" }}
          >
            Elegant ladies wear, delivered across Nepal
          </p>

          <div
            className="hero-rise mt-9 flex flex-wrap items-center justify-center gap-4"
            style={{ animationDelay: "0.36s" }}
          >
            <Link
              href="/products"
              className="group px-9 py-3.5 rounded-full bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm flex items-center gap-2 shadow-sm transition-all active:scale-95"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/contact"
              className="px-9 py-3.5 rounded-full bg-transparent hover:bg-[#E8DED2]/70 text-[#111111] font-medium text-sm border border-[#292929] transition-all active:scale-95"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Category Navigation Showcase */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#292929]">
              Browse by Style
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111]">
              Explore Our Curated Categories
            </h2>
            <div className="w-16 h-0.5 bg-[#111111] mx-auto rounded-full mt-2" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-[#E8DED2] shadow-xs hover:shadow-md transition-all duration-300 border border-[#E5E5E5]"
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-[#E8DED2] flex items-center justify-center text-[#111111]">
                    <Sparkles className="w-8 h-8" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/80 via-[#171717]/15 to-transparent flex flex-col justify-end p-5 text-[#F8F5F0]">
                  <h3 className="font-serif text-lg font-semibold group-hover:text-[#E8DED2] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-[#E8DED2] font-medium inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Shop Now <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 text-center">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#FFFFFF] hover:bg-[#E8DED2] text-[#111111] hover:text-[#292929] font-medium text-sm border border-[#111111]/70 hover:border-[#292929] transition-all shadow-2xs active:scale-95"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 text-[#292929]" />
            </Link>
          </div>
        </section>
      )}

      {/* Dynamic Homepage Sections from Settings */}
      <div id="featured" className="space-y-16">
        {sections.map((section, idx) => (
          <section key={idx} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-[#E5E5E5] gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#292929]">
                  Stock Sell Clothing Edit
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111] mt-1">
                  {section.sectionName}
                </h2>
              </div>
              <Link
                href="/products"
                className="text-sm font-medium text-[#292929] hover:text-[#111111] flex items-center gap-1 hover:translate-x-0.5 transition-all"
              >
                View All Items <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {section.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Brand Aesthetic Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#E8DED2] border border-[#E5E5E5] text-[#111111] p-8 sm:p-12 lg:p-16 shadow-xs">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#292929]">
              The Stock Sell Clothing Experience
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold leading-tight text-[#111111]">
              Designed with Delicate Details & Flattering Cuts
            </h2>
            <p className="text-[#171717]/85 text-sm sm:text-base leading-relaxed">
              Every outfit is hand-curated to ensure supreme fabric softness, timeless wearability, and a silhouette that makes you shine on every occasion.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href="/track"
                className="px-7 py-3 rounded-full bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm transition shadow-2xs"
              >
                Track An Order
              </Link>
              <a
                href="#featured"
                className="px-7 py-3 rounded-full bg-[#FFFFFF] border border-[#111111] text-[#111111] font-medium text-sm hover:bg-[#E5E5E5]/50 transition"
              >
                Browse Catalog
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
