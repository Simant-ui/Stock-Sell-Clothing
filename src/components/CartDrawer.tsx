"use client";

import { useCart } from "@/context/CartContext";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, subtotal, totalCount } =
    useCart();

  // Prevent background scrolling when cart drawer is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-[#171717]/45 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#F8F5F0] shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out border-l border-[#E5E5E5]">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#E5E5E5] flex items-center justify-between bg-[#E8DED2]/60">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#292929]" />
              <h2 className="text-lg font-serif font-bold text-[#111111]">Your Shopping Bag</h2>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#FFFFFF] text-[#292929] border border-[#E5E5E5]">
                {totalCount} {totalCount === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-full text-[#666666] hover:text-[#111111] hover:bg-[#E8DED2] transition"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E5E5]/70">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-[#E8DED2] flex items-center justify-center mb-4 text-[#111111] border border-[#E5E5E5]">
                  <ShoppingBag className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-serif font-medium text-[#111111] mb-1">Your bag is empty</h3>
                <p className="text-sm text-[#666666] max-w-xs mb-6">
                  Explore our exquisite ladies collection and add your favorite outfits.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm transition shadow-2xs"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor?.name || "default"}`}
                  className="py-4 flex gap-4 items-center group"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-[#E8DED2] border border-[#E5E5E5] shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#111111] bg-[#E8DED2]">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="text-sm font-medium text-[#111111] hover:text-[#292929] transition truncate block"
                    >
                      {item.productName}
                    </Link>

                    {/* Variant badge */}
                    {item.selectedColor && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xs text-[#666666] font-medium">
                          {item.selectedColor.name}
                        </span>
                      </div>
                    )}

                    {/* Price */}
                    <div className="mt-1 text-sm font-semibold text-[#292929]">
                      Rs. {item.productPrice.toLocaleString()}
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-[#E5E5E5] rounded-full bg-[#FFFFFF]">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.productQuantity - 1,
                              item.selectedColor?.name
                            )
                          }
                          className="p-1 text-[#111111] hover:text-[#292929] rounded-full transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#171717] min-w-6 text-center">
                          {item.productQuantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.productQuantity + 1,
                              item.selectedColor?.name
                            )
                          }
                          className="p-1 text-[#111111] hover:text-[#292929] rounded-full transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId, item.selectedColor?.name)}
                        className="p-1 text-[#666666] hover:text-[#B84A52] transition ml-auto"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Subtotal & Checkout */}
          {cart.length > 0 && (
            <div className="border-t border-[#E5E5E5] p-6 bg-[#E8DED2]/50 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm text-[#171717]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#111111] text-base">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-[#666666]">
                  Delivery calculated at checkout (Rs. 100 Valley / Rs. 200 Outside).
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-2 text-xs font-medium text-[#111111] hover:text-[#292929] transition"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
