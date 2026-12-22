"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Search, Sparkles, MapPin, Truck } from "lucide-react";
import { useState, useEffect } from "react";

export function Navbar() {
  const { totalCount, setIsCartOpen } = useCart();
  const [navbarCategories, setNavbarCategories] = useState<
    Array<{ id: string; name: string; slug: string }>
  >([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    fetch("/api/categories?navbar=true")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNavbarCategories(data);
        }
      })
      .catch((err) => console.error("Error fetching navbar categories", err));

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#111111] text-white text-xs py-2.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#E8DED2]" />
        <span>Kathmandu Valley & All Nepal Delivery • Seamless Fonepay QR & COD</span>
        <span className="hidden sm:inline opacity-60">|</span>
        <Link
          href="/track"
          className="hidden sm:inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#E8DED2] transition font-semibold"
        >
          <Truck className="w-3 h-3" /> Track My Order
        </Link>
      </div>

      {/* Main Navigation Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "glass-header shadow-xs py-3" : "bg-[#F8F5F0] border-b border-[#E5E5E5] py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center group py-0.5">
              <span className="text-3xl sm:text-[34px] font-script font-normal leading-none text-[#111111] group-hover:text-[#292929] transition-colors">
                Stock Sell Clothing
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#111111]">
              <Link
                href="/"
                className="hover:text-[#292929] transition-colors py-1 border-b-2 border-transparent hover:border-[#292929]"
              >
                Home
              </Link>
              {navbarCategories.length > 0 ? (
                navbarCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="hover:text-[#292929] transition-colors py-1 border-b-2 border-transparent hover:border-[#292929]"
                  >
                    {cat.name}
                  </Link>
                ))
              ) : (
                <>
                  <Link
                    href="/products"
                    className="hover:text-[#292929] transition-colors py-1 border-b-2 border-transparent hover:border-[#292929]"
                  >
                    Shop
                  </Link>
                  <Link
                    href="/categories"
                    className="hover:text-[#292929] transition-colors py-1 border-b-2 border-transparent hover:border-[#292929]"
                  >
                    Categories
                  </Link>
                </>
              )}
              <Link
                href="/track"
                className="flex items-center gap-1.5 text-[#292929] hover:text-[#111111] font-medium px-3.5 py-1.5 rounded-full bg-[#E8DED2] border border-[#111111]/60 hover:bg-[#E5E5E5]/60 transition"
              >
                <Truck className="w-3.5 h-3.5" />
                Track Order
              </Link>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/products"
                className="p-2.5 rounded-full text-[#111111] hover:text-[#292929] hover:bg-[#E8DED2] border border-transparent hover:border-[#E5E5E5] transition-all duration-200 active:scale-95"
                title="Search products"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </Link>

              <Link
                href="/track"
                className="sm:hidden p-2 text-[#111111] hover:text-[#292929] hover:bg-[#E8DED2] rounded-full transition"
                title="Track Order"
              >
                <Truck className="w-5 h-5" />
              </Link>

              {/* Cart Drawer Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-full bg-[#E8DED2] hover:bg-[#E5E5E5]/80 text-[#111111] hover:text-[#292929] border border-[#111111]/50 transition-all duration-200 active:scale-95"
                aria-label="View shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#292929] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
