"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/Toast";
import { Select } from "@/components/Select";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  StickyNote,
} from "lucide-react";

const STATUSES = ["processing", "out_for_delivery", "cancelled"];

const STATUS_STYLE: Record<string, string> = {
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  out_for_delivery: "bg-amber-50 text-amber-700 border-amber-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const STATUS_LABELS: Record<string, string> = {
  processing: "Processing",
  out_for_delivery: "Out for Delivery",
  cancelled: "Cancelled",
};

const rs = (n: number | string) => `Rs. ${Number(n).toLocaleString()}`;

export default function AdminOrderDetailPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) router.replace("/admin");
        else {
          setAdminEmail(d.email || "Super Admin");
          setAuthed(true);
        }
      })
      .catch(() => router.replace("/admin"));
  }, [router]);

  useEffect(() => {
    if (!authed) return;
    fetch(`/api/admin/orders/${orderId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed to load order");
        setOrder(d);
      })
      .catch((e) => setError(e.message));
  }, [authed, orderId]);

  const updateStatus = async (status: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, orderStatus: status }),
      });
      if (!res.ok) throw new Error();
      setOrder({ ...order, orderStatus: status });
      toast.success("Order status updated!");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  if (!authed || (!order && !error)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="w-6 h-6 animate-spin text-[#111111]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-stone-50">
        <p className="text-sm text-stone-600">{error}</p>
        <Link href="/admin?tab=orders" className="text-sm font-semibold text-[#111111] hover:underline">
          Back to admin
        </Link>
      </div>
    );
  }

  const items: any[] = order.orderItems || [];

  return (
    <AdminShell
      activeTab="orders"
      onSelect={(tab) => router.push(`/admin?tab=${tab}`)}
      adminEmail={adminEmail}
      onLogout={async () => {
        await fetch("/api/admin/auth", { method: "DELETE" });
        router.replace("/admin");
      }}
    >
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin?tab=orders"
              className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
              aria-label="Back to orders"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-serif font-bold text-stone-900 truncate">
                Order <span className="font-mono text-[#111111]">{order.orderId}</span>
              </h1>
              <p className="text-[11px] text-stone-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
          <Link
            href={`/track/${order.orderId}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline shrink-0"
          >
            Customer view <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 font-serif font-bold text-stone-900">
              Items ({items.length})
            </div>
            <ul className="divide-y divide-stone-100">
              {items.map((i, idx) => (
                <li key={idx} className="px-6 py-4 flex items-center gap-4">
                  {i.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.image} alt={i.productName} className="w-14 h-[72px] rounded-lg object-cover border border-[#E5E5E5] bg-[#F8F5F0] shrink-0" />
                  ) : (
                    <div className="w-14 h-[72px] rounded-lg bg-stone-100 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{i.productName}</p>
                    <p className="text-[11px] text-stone-500">
                      {i.sku && <>SKU: {i.sku}</>}
                      {i.selectedColor && <> • Variant: {i.selectedColor}</>}
                    </p>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {rs(i.productPrice)} × {i.productQuantity}
                    </p>
                  </div>
                  <div className="text-sm font-bold text-stone-900">
                    {rs(Number(i.productPrice) * Number(i.productQuantity))}
                  </div>
                </li>
              ))}
            </ul>
            <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{rs(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery ({order.deliveryArea.replace("_", " ")})</span>
                <span>{rs(order.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between font-bold text-stone-900 text-base pt-1.5 border-t border-stone-200">
                <span>Total</span>
                <span>{rs(order.total)}</span>
              </div>
            </div>
          </section>

          {order.specialRequest && (
            <section className="bg-white rounded-2xl border border-stone-200 p-6">
              <h2 className="font-serif font-bold text-stone-900 flex items-center gap-2 mb-2">
                <StickyNote className="w-4 h-4 text-[#666666]" /> Special Request
              </h2>
              <p className="text-sm text-stone-700 whitespace-pre-wrap">{order.specialRequest}</p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
            <h2 className="font-serif font-bold text-stone-900">Order Status</h2>
            <span
              className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full border ${
                STATUS_STYLE[order.orderStatus] || STATUS_STYLE.processing
              }`}
            >
              {STATUS_LABELS[order.orderStatus] || order.orderStatus}
            </span>
            <Select
              value={order.orderStatus}
              disabled={saving}
              onChange={updateStatus}
              buttonClassName="py-2.5 text-sm font-medium"
              options={STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] || s }))}
            />
          </section>

          <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3 text-sm">
            <h2 className="font-serif font-bold text-stone-900">Customer</h2>
            <p className="font-semibold text-stone-900">{order.customerName}</p>
            <p className="flex items-center gap-2 text-stone-600">
              <Phone className="w-4 h-4 text-[#666666]" />
              <a href={`tel:${order.phoneNumber}`} className="hover:underline">{order.phoneNumber}</a>
            </p>
            <p className="flex items-center gap-2 text-stone-600 break-all">
              <Mail className="w-4 h-4 text-[#666666] shrink-0" />
              <a href={`mailto:${order.email}`} className="hover:underline">{order.email}</a>
            </p>
            <p className="flex items-start gap-2 text-stone-600">
              <MapPin className="w-4 h-4 text-[#666666] shrink-0 mt-0.5" />
              <span>
                {order.deliveryAddress}
                {(order as any).district && (
                  <span className="block text-xs font-semibold text-[#111111] mt-1">
                    District: {(order as any).district} • {order.deliveryArea === "inside_valley" ? "Inside Valley" : "Outside Valley"}
                  </span>
                )}
              </span>
            </p>
          </section>

          <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-2 text-sm">
            <h2 className="font-serif font-bold text-stone-900">Payment</h2>
            <p className="flex items-center gap-2 text-stone-600">
              <CreditCard className="w-4 h-4 text-[#666666]" />
              <span className="uppercase font-semibold">{order.paymentMethod.replace(/_/g, " ")}</span>
            </p>
          </section>
        </div>
      </main>
    </AdminShell>
  );
}
