"use client";

import { Select } from "@/components/Select";
import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useInfiniteScroll, ScrollSentinel } from "@/lib/useInfiniteScroll";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  Tag,
  Check,
} from "lucide-react";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface Props {
  initialProducts: ProductData[];
  categories: CategoryOption[];
  minCatalogPrice: number;
  maxCatalogPrice: number;
}

export function ProductsListingClient({
  initialProducts,
  categories,
  minCatalogPrice,
  maxCatalogPrice,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL query params
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "recommended";
  const initialMinPrice = searchParams.get("minPrice")
    ? Number(searchParams.get("minPrice"))
    : minCatalogPrice;
  const initialMaxPrice = searchParams.get("maxPrice")
    ? Number(searchParams.get("maxPrice"))
    : maxCatalogPrice;

  // State
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortOption, setSortOption] = useState<string>(initialSort);
  const [minPrice, setMinPrice] = useState<number>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<number>(initialMaxPrice);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    if (sortOption && sortOption !== "recommended") {
      params.set("sort", sortOption);
    }
    if (minPrice > minCatalogPrice) {
      params.set("minPrice", String(minPrice));
    }
    if (maxPrice < maxCatalogPrice) {
      params.set("maxPrice", String(maxPrice));
    }

    const queryString = params.toString();
    const newUrl = queryString ? `/products?${queryString}` : "/products";
    window.history.replaceState(null, "", newUrl);
  }, [selectedCategory, searchQuery, sortOption, minPrice, maxPrice, minCatalogPrice, maxCatalogPrice]);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortOption("recommended");
    setMinPrice(minCatalogPrice);
    setMaxPrice(maxCatalogPrice);
  };

  const isFiltered =
    selectedCategory !== "all" ||
    searchQuery.trim() !== "" ||
    sortOption !== "recommended" ||
    minPrice > minCatalogPrice ||
    maxPrice < maxCatalogPrice;

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        // Category filter
        if (selectedCategory !== "all") {
          if (p.category?.slug !== selectedCategory) {
            return false;
          }
        }

        // Search query filter (matches name, description, SKU, or category)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = p.name.toLowerCase().includes(q);
          const descMatch = p.description?.toLowerCase().includes(q);
          const skuMatch = p.sku?.toLowerCase().includes(q);
          const catMatch = p.category?.name?.toLowerCase().includes(q);
          if (!nameMatch && !descMatch && !skuMatch && !catMatch) {
            return false;
          }
        }

        // Price range filter
        const effectivePrice = Number(p.offerPrice || p.price);
        if (effectivePrice < minPrice || effectivePrice > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = Number(a.offerPrice || a.price);
        const priceB = Number(b.offerPrice || b.price);

        switch (sortOption) {
          case "a-z":
            return a.name.localeCompare(b.name);
          case "z-a":
            return b.name.localeCompare(a.name);
          case "low-to-high":
            return priceA - priceB;
          case "high-to-low":
            return priceB - priceA;
          case "recommended":
          default:
            return 0; // Natural database order (latest)
        }
      });
  }, [initialProducts, selectedCategory, searchQuery, sortOption, minPrice, maxPrice]);

  const { visible: visibleProducts, hasMore, sentinelRef } = useInfiniteScroll(filteredProducts, 9);

  // Shared Filter UI Controls
  const renderFilterControls = (isMobile = false) => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center justify-between">
          <span>Categories</span>
          <Tag className="w-3.5 h-3.5 text-[#111111]" />
        </label>

        <div className="space-y-1">
          {/* Individual Categories */}
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(isSelected ? "all" : cat.slug);
                  if (isMobile) setIsMobileFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-[#111111] text-white shadow-2xs font-semibold"
                    : "text-[#171717] hover:bg-[#E8DED2]/70 hover:text-[#111111]"
                }`}
              >
                <span className="flex items-center gap-2">
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  {cat.name}
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-[#E8DED2] text-[#666666]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-4 pt-5 border-t border-[#E5E5E5]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            Price Range
          </label>
          <span className="text-xs font-semibold text-[#292929]">
            Rs. {minPrice.toLocaleString()} - Rs. {maxPrice.toLocaleString()}
          </span>
        </div>

        {/* Price Range Slider */}
        <div className="relative h-5 mt-2 mx-1">
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 rounded-full bg-[#E5E5E5]" />
          <div
            className="absolute top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#111111]"
            style={{
              left: `${((minPrice - minCatalogPrice) / Math.max(1, maxCatalogPrice - minCatalogPrice)) * 100}%`,
              right: `${100 - ((maxPrice - minCatalogPrice) / Math.max(1, maxCatalogPrice - minCatalogPrice)) * 100}%`,
            }}
          />
          <input
            type="range"
            aria-label="Minimum price"
            min={minCatalogPrice}
            max={maxCatalogPrice}
            step={100}
            value={minPrice}
            onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
            className="absolute inset-0 w-full h-5 appearance-none bg-transparent pointer-events-none focus:outline-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#FFFFFF] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#292929] [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#FFFFFF] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#292929] [&::-moz-range-thumb]:cursor-pointer"
          />
          <input
            type="range"
            aria-label="Maximum price"
            min={minCatalogPrice}
            max={maxCatalogPrice}
            step={100}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
            className="absolute inset-0 w-full h-5 appearance-none bg-transparent pointer-events-none focus:outline-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#FFFFFF] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#292929] [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#FFFFFF] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#292929] [&::-moz-range-thumb]:cursor-pointer"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={
          selectedCategory !== "all"
            ? [
                { label: "Shop All Products", href: "/products" },
                {
                  label:
                    categories.find((c) => c.slug === selectedCategory)?.name ||
                    selectedCategory,
                },
              ]
            : [{ label: "Shop All Products" }]
        }
      />

      {/* Main Responsive Flex Layout */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* ===================== DESKTOP LEFT SIDEBAR: FILTERS ===================== */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="bg-[#FFFFFF] rounded-3xl border border-[#E5E5E5] p-6 shadow-2xs space-y-6 sticky top-24">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#292929]" />
                <h3 className="font-serif font-bold text-[#111111] text-base">Filters</h3>
              </div>
              {isFiltered && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-[#292929] hover:text-[#111111] flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Desktop Filter Controls */}
            {renderFilterControls(false)}
          </div>
        </aside>

        {/* ===================== MOBILE FILTER DRAWER ===================== */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            {/* Backdrop */}
            <div
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 bg-[#171717]/45 backdrop-blur-xs transition-opacity"
            />

            {/* Slide-in Panel */}
            <div className="relative w-full max-w-xs sm:max-w-sm bg-[#F8F5F0] h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300 border-l border-[#E5E5E5]">
              <div className="space-y-6">
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#292929]" />
                    <h3 className="font-serif font-bold text-[#111111] text-lg">Filters</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {isFiltered && (
                      <button
                        onClick={handleResetFilters}
                        className="text-xs font-semibold text-[#292929] hover:text-[#111111] flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                    <button
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="p-1.5 text-[#666666] hover:text-[#111111] rounded-full hover:bg-[#E8DED2]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Mobile Filter Controls */}
                {renderFilterControls(true)}
              </div>

              {/* Bottom Apply Button */}
              <div className="pt-6 border-t border-[#E5E5E5] mt-6">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-3 bg-[#111111] hover:bg-[#292929] text-white rounded-2xl font-medium text-sm shadow-xs active:scale-95 transition"
                >
                  Apply Filters ({filteredProducts.length} Results)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===================== RIGHT SIDE: SEARCH BAR, SORT & PRODUCTS ===================== */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Search & Sort Controls Bar */}
          <div className="bg-[#FFFFFF] rounded-3xl p-4 sm:p-5 border border-[#E5E5E5] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#111111] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dresses, co-ords, tops, styles..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#F8F5F0] border border-[#E5E5E5] focus:bg-[#FFFFFF] focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2] text-xs sm:text-sm text-[#171717] placeholder-[#666666]/60 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#111111] p-0.5 rounded-full"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Selector & Mobile Filter Trigger */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Mobile Filter Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#E8DED2] hover:bg-[#E5E5E5]/70 text-[#111111] border border-[#111111]/60 text-xs font-medium shadow-2xs transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {selectedCategory !== "all" && (
                    <span className="w-2 h-2 rounded-full bg-[#292929]" />
                  )}
                </button>

                {/* Sort Dropdown */}
                <Select
                  value={sortOption}
                  onChange={setSortOption}
                  className="min-w-44"
                  buttonClassName="bg-[#F8F5F0] hover:bg-[#E8DED2]/60 border-[#E5E5E5] text-xs font-medium py-2.5 px-3.5 rounded-2xl"
                  options={[
                    { value: "recommended", label: "Recommended" },
                    { value: "a-z", label: "A to Z" },
                    { value: "z-a", label: "Z to A" },
                    { value: "low-to-high", label: "Price: Low to High" },
                    { value: "high-to-low", label: "Price: High to Low" },
                  ]}
                />
              </div>
            </div>

          </div>

          {/* ===================== PRODUCT GRID ===================== */}
          {filteredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <ScrollSentinel sentinelRef={sentinelRef} hasMore={hasMore} />
            </>
          ) : (
            /* Empty State */
            <div className="bg-[#FFFFFF] rounded-3xl border border-[#E5E5E5] p-12 text-center space-y-4 shadow-2xs">
              <div className="w-16 h-16 rounded-full bg-[#E8DED2] text-[#111111] flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-serif font-bold text-[#111111]">
                  No styles match your filters
                </h3>
                <p className="text-xs sm:text-sm text-[#666666] max-w-sm mx-auto">
                  Try adjusting your search terms or expanding your price range to discover our luxury collection.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#292929] text-white text-xs font-medium shadow-2xs transition"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
