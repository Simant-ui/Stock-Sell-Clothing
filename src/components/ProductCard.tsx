"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Eye, Heart } from "lucide-react";

export interface ProductColor {
  name: string;
  colorCode: string;
  quantity?: number;
  images: string[];
}

export interface ProductData {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  offerPrice?: number | string | null;
  sku: string;
  quantity: number;
  description: string;
  colors: ProductColor[];
  category?: {
    name: string;
    slug: string;
  } | null;
}

export function ProductCard({ product }: { product: ProductData }) {
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);

  const colors = Array.isArray(product.colors) ? product.colors : [];
  const defaultColor = colors[0];
  const images = defaultColor?.images || [];

  const mainImage = images[0] || "/placeholder-dress.jpg";
  const hoverImage = images[1] || mainImage;

  const regularPrice = Number(product.price);
  const offerPrice = product.offerPrice ? Number(product.offerPrice) : null;
  const currentPrice = offerPrice || regularPrice;
  const hasDiscount = offerPrice && offerPrice < regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - offerPrice) / regularPrice) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      productName: product.name,
      productPrice: currentPrice,
      productQuantity: 1,
      selectedColor: defaultColor
        ? { name: defaultColor.name, colorCode: defaultColor.colorCode }
        : undefined,
      image: mainImage,
      slug: product.slug,
    });
  };

  return (
    <div
      className="group relative bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E5E5E5] hover:border-[#111111]/70 transition-all duration-300 hover:shadow-md flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image container */}
      <Link href={`/product/${product.slug}`} className="relative aspect-[3/4] w-full overflow-hidden bg-[#E8DED2]/50 block">
        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#292929] text-white shadow-xs">
            {discountPercent}% OFF
          </span>
        )}

        {/* Primary and secondary hover image */}
        <img
          src={isHovered && images.length > 1 ? hoverImage : mainImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Hover Quick Actions */}
        <div className="absolute inset-x-0 bottom-3 px-3 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <button
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FFFFFF]/95 hover:bg-[#111111] hover:text-white text-[#111111] font-medium text-xs shadow-sm backdrop-blur-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-[#E5E5E5]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Quick Add</span>
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category */}
        {product.category && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#292929] mb-1">
            {product.category.name}
          </span>
        )}

        {/* Title */}
        <Link
          href={`/product/${product.slug}`}
          className="font-serif text-sm font-medium text-[#111111] hover:text-[#292929] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>



        {/* Pricing */}
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-base font-semibold text-[#292929]">
            Rs. {currentPrice.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#666666] font-normal line-through decoration-[#111111]">
              Rs. {regularPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
