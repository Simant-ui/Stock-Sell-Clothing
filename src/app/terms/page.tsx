import { Breadcrumb } from "@/components/Breadcrumb";

export const metadata = { title: "Terms & Conditions | Stock Sell Clothing" };

const sections = [
  { title: "1. General", body: "By using the Stock Sell Clothing website and placing an order, you agree to these terms and conditions. We may update them from time to time, and the latest version is always available on this page." },
  { title: "2. Products & Pricing", body: "We make every effort to display product colors, images and prices accurately. Colors may vary slightly depending on your screen. All prices are in Nepalese Rupees (NPR) and may change without notice. Offers apply while stock lasts." },
  { title: "3. Orders", body: "An order is confirmed once we accept it. We may cancel an order due to stock unavailability, pricing errors or incomplete delivery details, in which case any payment made will be refunded." },
  { title: "4. Payment", body: "We accept Fonepay QR payments and Cash on Delivery. For Cash on Delivery, the full amount is payable when your order is delivered." },
  { title: "5. Delivery", body: "Delivery inside Kathmandu Valley and outside the valley is charged at the rates shown at checkout. Delivery times are estimates and may be affected by location or circumstances beyond our control." },
  { title: "6. Returns & Exchanges", body: "If you receive a damaged or incorrect item, contact us within 48 hours of delivery with your order ID and photos. Items must be unused, unwashed and in original condition to be eligible for exchange." },
  { title: "7. Privacy", body: "We collect only the information needed to process your order or reply to your enquiry (such as name, phone, email and address). We do not sell your personal information to third parties." },
  { title: "8. Contact", body: "For questions about these terms, please reach us through our Contact Us page." },
];

export default function TermsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <Breadcrumb items={[{ label: "Terms & Conditions" }]} />
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111]">Terms & Conditions</h1>
        <p className="text-xs text-[#666666]">Please read these terms carefully before shopping with us.</p>
      </div>
      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
        {sections.map((s) => (
          <section key={s.title} className="space-y-1.5">
            <h2 className="font-serif font-bold text-[#111111]">{s.title}</h2>
            <p className="text-sm text-[#171717] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
