"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  AlertCircle,
  Copy,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export interface OrderDetail {
  id: string;
  orderId: string;
  customerName: string;
  phoneNumber: string;
  email: string;
  deliveryAddress: string;
  deliveryArea: string;
  district?: string | null;
  specialRequest?: string | null;
  paymentMethod: string;
  orderStatus: string;
  orderItems: Array<{
    productId: string;
    productName: string;
    productPrice: number;
    productQuantity: number;
    selectedColor?: string;
  }>;
  subtotal: number | string;
  deliveryCharge: number | string;
  total: number | string;
  createdAt: string;
}

export function OrderDetailView({
  order,
  isNewSuccess = false,
}: {
  order: OrderDetail;
  isNewSuccess?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isNewSuccess) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#111111", "#292929", "#E8DED2", "#E5E5E5"],
        });
      } catch (e) {
        // ignore
      }
    }
  }, [isNewSuccess]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine stage index
  const statusSteps = [
    { key: "processing", label: "Processing & Packing", icon: Package },
    { key: "out_for_delivery", label: "Out for Delivery", icon: Truck },
  ];

  const currentStatus = order.orderStatus.toLowerCase();
  const isCancelled = currentStatus === "cancelled";

  const getStepIndex = () => {
    if (currentStatus === "out_for_delivery") return 1;
    return 0; // processing
  };

  const activeStepIndex = getStepIndex();

  return (
    <div className="space-y-8">
      {/* Success banner if new order */}
      {isNewSuccess && (
        <div className="p-6 rounded-3xl bg-[#111111] text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold">Thank You for Your Order!</h2>
              <p className="text-xs text-[#F8F5F0]/90 mt-0.5">
                We have received your order and our team is preparing it with care.
              </p>
            </div>
          </div>
          <button
            onClick={handleCopyLink}
            className="px-4 py-2 rounded-xl bg-[#FFFFFF] text-[#111111] font-semibold text-xs shadow-xs hover:bg-[#E8DED2] transition shrink-0 flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? "Link Copied!" : "Save Tracking Link"}</span>
          </button>
        </div>
      )}

      {/* Main Order Card */}
      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E5E5E5] shadow-xs p-6 sm:p-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E5E5E5] gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#666666]">Order ID:</span>
              <span className="text-xl font-mono font-bold text-[#292929] tracking-wider bg-[#E8DED2] px-2.5 py-0.5 rounded-lg border border-[#E5E5E5]">
                {order.orderId}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#666666] mt-2">
              <Calendar className="w-3.5 h-3.5 text-[#111111]" />
              <span>
                Placed on {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                isCancelled
                  ? "bg-[#E8DED2] text-[#B84A52]"
                  : currentStatus === "out_for_delivery"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-[#E8DED2] text-[#111111]"
              }`}
            >
              Status: {currentStatus === "out_for_delivery" ? "Out for Delivery" : currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
            </span>
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl border border-[#E5E5E5] hover:bg-[#E8DED2] text-[#111111] transition"
              title="Copy tracking link"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Tracker */}
        {!isCancelled ? (
          <div className="py-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#666666] mb-6">
              Delivery Progress
            </h3>
            <div className="relative">
              {/* Line */}
              <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-[#E5E5E5]/60 -z-0" />
              <div
                className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-[#111111] transition-all duration-500 -z-0"
                style={{
                  width: `${(activeStepIndex / (statusSteps.length - 1)) * 100}%`,
                }}
              />

              {/* Steps */}
              <div className="grid grid-cols-2 relative z-10 text-center">
                {statusSteps.map((step, idx) => {
                  const isDone = idx <= activeStepIndex;
                  const isCurrent = idx === activeStepIndex;
                  const Icon = step.icon;

                  return (
                    <div key={step.key} className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          isDone
                            ? "bg-[#111111] text-white shadow-xs"
                            : "bg-[#E8DED2] text-[#666666]"
                        } ${isCurrent ? "ring-4 ring-[#E8DED2] scale-110" : ""}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[11px] sm:text-xs font-medium mt-2 max-w-[80px] sm:max-w-none ${
                          isDone ? "text-[#111111] font-semibold" : "text-[#666666]"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#E8DED2] border border-[#111111]/50 text-[#B84A52] text-xs flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>This order was cancelled. Please contact customer care for assistance.</span>
          </div>
        )}

        {/* Customer & Delivery Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E5E5E5]/70">
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Customer Details
            </h4>
            <div className="space-y-1.5 text-sm text-[#171717]">
              <p className="font-semibold text-[#111111]">{order.customerName}</p>
              <p className="flex items-center gap-2 text-[#171717] text-xs">
                <Phone className="w-3.5 h-3.5 text-[#111111]" /> {order.phoneNumber}
              </p>
              <p className="flex items-center gap-2 text-[#171717] text-xs">
                <Mail className="w-3.5 h-3.5 text-[#111111]" /> {order.email}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Delivery Destination & Payment
            </h4>
            <div className="space-y-1.5 text-sm text-[#171717]">
              <p className="flex items-start gap-2 text-xs text-[#171717]">
                <MapPin className="w-3.5 h-3.5 text-[#111111] shrink-0 mt-0.5" />
                <span>
                  {order.deliveryAddress}
                  {order.district && `, ${order.district}`} (
                  <span className="font-semibold">
                    {order.deliveryArea === "inside_valley" ? "Inside Valley" : "Outside Valley"}
                  </span>
                  )
                </span>
              </p>
              <p className="text-xs text-[#171717]">
                Payment Method:{" "}
                <span className="font-semibold uppercase text-[#111111]">
                  {order.paymentMethod === "fonepay" ? "Fonepay Dynamic QR" : "Cash on Delivery"}
                </span>
              </p>
              {order.specialRequest && (
                <p className="text-xs text-[#666666] italic">
                  Note: &ldquo;{order.specialRequest}&rdquo;
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="pt-6 border-t border-[#E5E5E5]/70 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#666666]">
            Purchased Designs
          </h4>

          <div className="divide-y divide-[#E5E5E5]/60">
            {order.orderItems.map((item, idx) => (
              <div key={idx} className="py-3.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#E8DED2] flex items-center justify-center text-[#292929] font-semibold text-xs">
                    {item.productQuantity}x
                  </div>
                  <div>
                    <h5 className="font-medium text-[#111111]">{item.productName}</h5>
                    {item.selectedColor && (
                      <span className="text-xs text-[#666666]">Variant: {item.selectedColor}</span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-semibold text-[#111111]">
                    Rs. {(Number(item.productPrice) * item.productQuantity).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#666666]">
                    Rs. {Number(item.productPrice).toLocaleString()} each
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="border-t border-[#E5E5E5] pt-4 space-y-1.5 text-sm text-[#171717] max-w-xs ml-auto">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-[#111111]">
                Rs. {Number(order.subtotal).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span className="font-semibold text-[#111111]">
                Rs. {Number(order.deliveryCharge).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#111111] pt-2 border-t border-[#E5E5E5]">
              <span>Total Paid/Due:</span>
              <span className="text-[#292929] text-lg">
                Rs. {Number(order.total).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#111111] hover:bg-[#171717] text-[#F8F5F0] font-medium text-sm transition shadow-xs"
        >
          <span>Continue Shopping Stock Sell Clothing</span>
        </Link>
      </div>
    </div>
  );
}
