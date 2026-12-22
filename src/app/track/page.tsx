"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, Search, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/site";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function TrackOrderPage() {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = orderIdInput.trim().toUpperCase();
    if (!cleanId) {
      setError("Please enter your 6-character Order ID");
      return;
    }

    setLoading(true);
    setError("");
    router.push(`/track/${cleanId}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <Breadcrumb items={[{ label: "Track Order" }]} />

      <div className="text-center space-y-3 mb-10">
        <div className="w-14 h-14 rounded-2xl bg-[#E8DED2] text-[#292929] border border-[#E5E5E5] flex items-center justify-center mx-auto shadow-2xs">
          <Truck className="w-7 h-7" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#292929]">
          Stock Sell Clothing Live Tracker
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#666666] max-w-md mx-auto">
          Enter your unique 6-character order code from your SMS or order confirmation receipt to view real-time status.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="max-w-lg mx-auto bg-[#FFFFFF] p-6 sm:p-8 rounded-3xl border border-[#E5E5E5] shadow-sm space-y-4">
        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-2">
              Enter 6-Character Order ID
            </label>
            <div className="relative">
              <input
                type="text"
                value={orderIdInput}
                onChange={(e) => {
                  setOrderIdInput(e.target.value.toUpperCase());
                  setError("");
                }}
                maxLength={10}
                placeholder="e.g. DH892X"
                className="w-full px-5 py-4 pl-12 rounded-2xl border-2 border-[#E5E5E5] bg-[#F8F5F0] text-base font-mono font-bold tracking-wider text-[#111111] placeholder:text-[#666666]/40 focus:outline-none focus:border-[#292929] focus:ring-4 focus:ring-[#E8DED2] uppercase transition"
              />
              <Search className="w-5 h-5 text-[#111111] absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
            {error && <p className="text-xs text-[#B84A52] mt-2">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-2xl bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
          >
            <span>{loading ? "Searching Order..." : "Track Order Now"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center">
          <p className="text-xs text-[#666666]">
            Can&apos;t find your order code? Check your SMS confirmation or contact {SUPPORT_EMAIL}
          </p>
        </div>
      </div>

      {/* Helpful Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-center">
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#E8DED2] text-[#292929] flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-[#111111] text-sm">Real-time Updates</h4>
          <p className="text-xs text-[#666666]">Live progress from packing to delivery dispatch</p>
        </div>

        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#E8DED2] text-[#292929] flex items-center justify-center mx-auto">
            <Truck className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-[#111111] text-sm">Valley & All Nepal</h4>
          <p className="text-xs text-[#666666]">Speedy local dispatch in 24-48 hours</p>
        </div>

        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#E8DED2] text-[#292929] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-[#111111] text-sm">Customer Helpline</h4>
          <p className="text-xs text-[#666666]">Assistance available on call and WhatsApp</p>
        </div>
      </div>
    </div>
  );
}
