"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { ProductCard, ProductColor, ProductData } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import {
  ShoppingBag,
  Heart,
  Check,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface ProductDetailClientProps {
  product: ProductData;
  relatedProducts: ProductData[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const router = useRouter();

  const colors = Array.isArray(product.colors) ? product.colors : [];
  // First color is default selected
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const activeColor = colors[selectedColorIndex] || colors[0];

  // Images for the active color
  const colorImages = activeColor?.images || [];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Stock is tracked per variant (legacy products fall back to the product-level stock)
  const stock = Number(activeColor?.quantity ?? product.quantity) || 0;
  const outOfStock = stock <= 0;

  // If user changes color, reset active image index to 0
  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    setQuantity(1);
    setActiveImageIndex(0);
  };

  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice ? Number(product.offerPrice) : null;
  const currentPrice = offerPrice || regularPrice;
  const hasDiscount = offerPrice && offerPrice < regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - offerPrice) / regularPrice) * 100)
    : 0;

  const currentDisplayImage =
    colorImages[activeImageIndex] || colorImages[0] || "/placeholder-dress.jpg";

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: quantity,
      selectedColor: activeColor
        ? { name: activeColor.name, colorCode: activeColor.colorCode }
        : undefined,
      image: currentDisplayImage,
      slug: product.slug,
    });
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: quantity,
      selectedColor: activeColor
        ? { name: activeColor.name, colorCode: activeColor.colorCode }
        : undefined,
      image: currentDisplayImage,
      slug: product.slug,
    });
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: "Categories", href: "/categories" },
          ...(product.category
            ? [{ label: product.category.name, href: `/category/${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Side: Images for selected color (constrained to 500x500px max) */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start space-y-4 w-full">
          <div className="relative w-full max-w-[500px] h-[360px] sm:h-[440px] lg:h-[500px] max-h-[500px] rounded-3xl overflow-hidden bg-[#E8DED2]/60 border border-[#E5E5E5] shadow-sm">
            {hasDiscount && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#292929] text-white shadow-xs">
                {discountPercent}% OFF
              </span>
            )}
            <img
              src={currentDisplayImage}
              alt={`${product.name} - ${activeColor?.name || ""}`}
              className="w-full h-full object-cover object-center transition-all duration-300"
            />
          </div>

          {/* Color Images Thumbnails */}
          {colorImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 w-full max-w-[500px]">
              {colorImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImageIndex === idx
                      ? "border-[#292929] ring-2 ring-[#E8DED2] scale-102"
                      : "border-[#E5E5E5] hover:border-[#111111] opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details & Controls */}
        <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
          <div>
            {product.category && (
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#292929]">
                {product.category.name}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111] mt-1">
              {product.name}
            </h1>
            <p className="text-xs text-[#666666] mt-1">SKU: {product.sku}</p>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 p-4 rounded-2xl bg-[#E8DED2]/60 border border-[#E5E5E5]">
            <span className="text-2xl sm:text-3xl font-semibold text-[#292929]">
              Rs. {currentPrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-base text-[#666666] font-normal line-through decoration-[#111111]">
                Rs. {regularPrice.toLocaleString()}
              </span>
            )}
            {hasDiscount && (
              <span className="ml-auto text-xs font-semibold text-[#111111] bg-[#FFFFFF] border border-[#E5E5E5] px-2.5 py-1 rounded-full">
                Save Rs. {(regularPrice - (offerPrice || 0)).toLocaleString()}
              </span>
            )}
          </div>

          {/* Color Selection Chips */}
          {colors.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#111111]">
                  Select Variant:{" "}
                  <span className="text-[#292929] font-semibold">{activeColor?.name}</span>
                </span>
                <span className="text-xs text-[#666666]">{colors.length} options</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {colors.map((c, idx) => {
                  const isSelected = selectedColorIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                        isSelected
                          ? "bg-[#E8DED2] border-[#292929] text-[#111111] ring-2 ring-[#E5E5E5]/70"
                          : "bg-[#FFFFFF] border-[#E5E5E5] text-[#171717] hover:border-[#111111]"
                      }`}
                    >
                      <span>{c.name}</span>
                      {Number(c.quantity ?? product.quantity) <= 0 && (
                        <span className="text-[10px] text-[#B84A52]">Sold out</span>
                      )}
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#292929] ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#111111]">Quantity</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E5E5E5] rounded-xl bg-[#FFFFFF] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#111111] hover:text-[#292929] transition rounded-lg hover:bg-[#E8DED2]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#171717] min-w-10 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(stock, 1), q + 1))}
                  className="p-2 text-[#111111] hover:text-[#292929] transition rounded-lg hover:bg-[#E8DED2]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {outOfStock ? (
                <span className="text-xs text-[#B84A52] font-medium">Out of stock</span>
              ) : (
                <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {stock <= 5 ? `Only ${stock} left` : "In Stock & Ready to Ship"}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className={`disabled:opacity-50 disabled:cursor-not-allowed w-full py-3.5 px-6 rounded-2xl bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] ${
                addedAnimation ? "ring-4 ring-[#E8DED2]" : ""
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{addedAnimation ? "Added to Bag!" : "Add to Shopping Bag"}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="disabled:opacity-50 disabled:cursor-not-allowed w-full py-3.5 px-6 rounded-2xl bg-[#111111] hover:bg-[#171717] text-[#F8F5F0] font-medium text-sm transition-all shadow-xs active:scale-[0.99]"
            >
              Buy It Now
            </button>
          </div>

          {/* Rich Description */}
          <div className="border-t border-[#E5E5E5] pt-6 space-y-2">
            <h3 className="font-serif font-bold text-[#111111] text-sm">Product Description</h3>
            <div className="text-sm text-[#171717] leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products from same category */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-[#E5E5E5] space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#292929]">
                Recommendations
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                You May Also Like
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
