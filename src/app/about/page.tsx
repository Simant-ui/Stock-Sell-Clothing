import { Heart, Sparkles, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata = { title: "About Us | Stock Sell Clothing" };

const values = [
  { icon: Sparkles, title: "Curated Style", text: "Every piece is hand-picked for graceful silhouettes and modern everyday elegance." },
  { icon: ShieldCheck, title: "Quality First", text: "We check fabric, stitching and finish before anything reaches you." },
  { icon: Truck, title: "Delivered Across Nepal", text: "Fast delivery inside Kathmandu Valley and to every corner of Nepal." },
  { icon: Heart, title: "Made for Women", text: "Designed around real needs of modern women, with care and attention." },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <Breadcrumb items={[{ label: "About Us" }]} />

      <div className="space-y-4 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#292929]">Our Story</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111]">About Stock Sell Clothing</h1>
        <p className="text-sm sm:text-base text-[#171717]/90 max-w-2xl mx-auto leading-relaxed">
          Stock Sell Clothing is a Kathmandu-based ladies wear boutique offering elevated dresses, co-ord sets,
          tops and bottoms for effortless everyday luxury.
        </p>
      </div>

      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4 text-sm text-[#171717] leading-relaxed">
        <h2 className="text-xl font-serif font-bold text-[#111111]">Elegance & Couture</h2>
        <p>
          We started Stock Sell Clothing with a simple idea: beautiful, well-made fashion should be easy to
          find and easy to buy. From a small collection, we have grown into a store trusted by
          customers across Nepal.
        </p>
        <p>
          Shop online, pay securely with Fonepay or choose Cash on Delivery, and track your order
          with a simple 6-character order ID.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#E8DED2] text-[#292929] flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-[#111111] text-sm">{title}</h3>
            <p className="text-xs text-[#666666] leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
