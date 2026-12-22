import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, Truck, RotateCcw, Phone, Mail, MapPin, Banknote } from "lucide-react";

export async function Footer() {
  const categories = await prisma.productCategory
    .findMany({
      where: { showOnHomepage: true },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, slug: true },
    })
    .catch(() => []);

  return (
    <footer className="bg-[#171717] text-[#E5E5E5] pt-16 pb-12 border-t border-[#292929]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Proposition Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-[#292929]">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#292929]/60 border border-[#E5E5E5]/15">
            <div className="w-12 h-12 rounded-xl bg-[#292929] text-[#E8DED2] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#FFFFFF] font-medium text-sm">Swift Nepal Delivery</h4>
              <p className="text-xs text-[#E5E5E5]/80 mt-0.5">Inside valley (Rs. 100) & Outside valley (Rs. 200)</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#292929]/60 border border-[#E5E5E5]/15">
            <div className="w-12 h-12 rounded-xl bg-[#292929] text-[#E8DED2] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#FFFFFF] font-medium text-sm">Fonepay QR & COD</h4>
              <p className="text-xs text-[#E5E5E5]/80 mt-0.5">Instant dynamic QR payment or Cash on Delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#292929]/60 border border-[#E5E5E5]/15">
            <div className="w-12 h-12 rounded-xl bg-[#292929] text-[#E8DED2] flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#FFFFFF] font-medium text-sm">Seamless Tracking</h4>
              <p className="text-xs text-[#E5E5E5]/80 mt-0.5">Instant real-time order tracking with 6-char ID</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <Link href="/" className="inline-block group">
              <span className="text-3xl font-script font-normal text-[#F8F5F0] group-hover:text-[#E8DED2] transition-colors">
                Stock Sell Clothing
              </span>
            </Link>
            <p className="text-sm text-[#E5E5E5]/80 leading-relaxed">
              Curating elevated aesthetics, graceful silhouettes, and modern ladies wear designed for effortless everyday luxury.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[#FFFFFF] font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Shop Categories
            </h3>
            <ul className="space-y-2 text-sm text-[#E5E5E5]/80">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="hover:text-[#E8DED2] transition">{cat.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-[#FFFFFF] font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Customer Support
            </h3>
            <ul className="space-y-2 text-sm text-[#E5E5E5]/80">
              <li>
                <Link href="/track" className="hover:text-[#E8DED2] transition">Track Your Order</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#E8DED2] transition">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E8DED2] transition">Contact Us</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#E8DED2] transition">Terms & Conditions</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-[#FFFFFF] font-serif font-semibold text-sm mb-4 tracking-wide uppercase">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-[#E5E5E5]/80">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#A89B8C] shrink-0" />
                <span>Kathmandu, Nepal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A89B8C] shrink-0" />
                <span>+977 980-0000000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#A89B8C] shrink-0" />
                <span>{SUPPORT_EMAIL}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#292929] flex flex-col sm:flex-row items-center justify-between text-xs text-[#E5E5E5]/70 gap-4">
          <div className="flex flex-col items-center sm:items-start gap-3">
            <span className="text-[#E5E5E5] font-medium">Payments Accepted:</span>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
            <span className="flex items-center gap-2 bg-[#FFFFFF] rounded-lg px-3 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/fonepaylogo.png" alt="Fonepay" className="h-5 w-auto" />
            </span>
            <span className="flex items-center gap-1.5 bg-[#292929] border border-[#E5E5E5]/20 rounded-lg px-3 py-1.5 text-[#F8F5F0] font-medium">
              <Banknote className="w-4 h-4 text-[#E8DED2]" />
              Cash on Delivery
            </span>
            </div>
          </div>
          <p>© {new Date().getFullYear()} Stock Sell Clothing. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
