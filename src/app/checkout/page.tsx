"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  AlertCircle,
  QrCode,
  Banknote,
  RotateCcw,
  X,
  Loader2,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Clock,
  Smartphone,
  RefreshCw,
} from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useToast } from "@/components/Toast";
import { DistrictSelect } from "@/components/DistrictSelect";
import { getDistrictRate, type DistrictCharges } from "@/lib/districts";

const QR_VALIDITY_SECONDS = 300;

export default function CheckoutPage() {
  const toast = useToast();
  const { cart, subtotal, clearCart, updateQuantity, removeFromCart } = useCart();
  const router = useRouter();

  // Delivery settings state
  const [districtCharges, setDistrictCharges] = useState<DistrictCharges>({});

  // Form state
  const [formData, setFormData] = useState({
    customerName: "",
    phoneNumber: "",
    email: "",
    deliveryAddress: "",
    district: "",
    specialRequest: "",
    paymentMethod: "fonepay" as "fonepay" | "cash_on_delivery",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fonepay Dynamic QR Modal State
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrString, setQrString] = useState("");
  const [paymentToken, setPaymentToken] = useState("");
  const socketRef = useRef<WebSocket | null>(null);
  const orderPlacedRef = useRef(false);
  const [qrAmount, setQrAmount] = useState(0);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [qrError, setQrError] = useState("");
  const [qrScanned, setQrScanned] = useState(false);
  const [qrExpired, setQrExpired] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(QR_VALIDITY_SECONDS);
  const [merchantCode, setMerchantCode] = useState("");
  const [lastWsMessage, setLastWsMessage] = useState("");
  const [wsState, setWsState] = useState<"none" | "connecting" | "open" | "closed">("none");

  const [fonepayEnabled, setFonepayEnabled] = useState(true);

  // Fetch store delivery charges
  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.fonepayEnabled === false) {
          setFonepayEnabled(false);
          setFormData((f) => ({ ...f, paymentMethod: "cash_on_delivery" }));
        }
        if (data.districtCharges && typeof data.districtCharges === "object") {
          setDistrictCharges(data.districtCharges);
        }
      })
      .catch((err) => console.error("Error fetching settings:", err));
  }, []);

  // When delivery area is outside valley, cash on delivery is not allowed: default to fonepay
  const codAllowed = formData.district ? getDistrictRate(districtCharges, formData.district).cod : true;

  useEffect(() => {
    if (!codAllowed && formData.paymentMethod === "cash_on_delivery") {
      setFormData((f) => ({ ...f, paymentMethod: "fonepay" }));
    }
  }, [codAllowed, formData.paymentMethod]);

  const deliveryFee = formData.district ? getDistrictRate(districtCharges, formData.district).charge : 0;

  const grandTotal = subtotal + deliveryFee;

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.customerName.trim()) newErrors.customerName = "Full name is required";
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (formData.phoneNumber.replace(/\D/g, "").length < 10) {
      newErrors.phoneNumber = "Enter a valid 10-digit mobile number";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (!formData.district) {
      newErrors.district = "Please select your district";
    }
    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = "Delivery address is required";
    }
    if (formData.district && !getDistrictRate(districtCharges, formData.district).enabled) {
      newErrors.district = "Delivery is not available in this district";
    }
    if (!codAllowed && formData.paymentMethod === "cash_on_delivery") {
      newErrors.paymentMethod = "Cash on delivery is unavailable for this district. Please choose Fonepay.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Asks the backend for a Fonepay QR + websocket URL and opens the payment modal.
  const startFonepayPayment = async () => {
    console.log("[Fonepay] Requesting QR for NPR", grandTotal);
    setIsSubmitting(true);
    setQrError("");
    try {
      const res = await fetch("/api/payment/fonepay/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: grandTotal,
          remarks: `StockSell-${formData.customerName.slice(0, 10)}`,
        }),
      });
      const data = await res.json();
      console.log("[Fonepay] Initiate response:", {
        ok: res.ok,
        success: data.success,
        hasQr: !!data.qrString,
        websocketUrl: data.websocketUrl ?? null,
        merchantCode: data.merchantCode,
        isSimulated: data.isSimulated,
        error: data.error,
      });
      if (data.success && data.qrString) {
        closeSocket();
        orderPlacedRef.current = false;
        setPaymentVerified(false);
        setQrScanned(false);
        setLastWsMessage("");
        setQrExpired(false);
        setSecondsLeft(QR_VALIDITY_SECONDS);
        setQrString(data.qrString);
        setPaymentToken(data.paymentToken);
        setMerchantCode(data.merchantCode || "");
        setQrAmount(grandTotal);
        setShowQrModal(true);

        // Listen to Fonepay's websocket; scan events update the UI, payment events trigger backend verification.
        if (data.websocketUrl) {
          connectWebSocket(data.websocketUrl, data.paymentToken);
        } else {
          console.warn("[Fonepay] No websocket URL returned for this QR; live scan status unavailable");
          setWsState("none");
        }
      } else {
        toast.error(data.error || "Failed to generate QR. Please try Cash on Delivery.");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error generating QR.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cart.length === 0) return;

    if (formData.paymentMethod === "fonepay") {
      startFonepayPayment();
    } else {
      // Direct Cash on Delivery placement
      submitOrderToDatabase();
    }
  };

  const closeSocket = useCallback(() => {
    socketRef.current?.close();
    socketRef.current = null;
  }, []);

  useEffect(() => closeSocket, [closeSocket]);

  const closeQrModal = () => {
    closeSocket();
    setShowQrModal(false);
  };

  // QR validity countdown
  useEffect(() => {
    if (!showQrModal || paymentVerified || qrExpired) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          closeSocket();
          console.log("[Fonepay] QR expired after", QR_VALIDITY_SECONDS, "seconds");
          setQrExpired(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [showQrModal, paymentVerified, qrExpired, closeSocket]);

  // Backend asks Fonepay whether the PRN is paid; if so, place the order.
  const verifyPayment = async (token: string, silent = false) => {
    if (orderPlacedRef.current) return;
    console.log(`[Fonepay] Verify request (${silent ? "background poll" : "manual / websocket"})`);
    if (!silent) {
      setIsCheckingPayment(true);
      setQrError("");
    }
    try {
      const res = await fetch("/api/payment/fonepay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentToken: token }),
      });
      const data = await res.json();
      console.log("[Fonepay] Verify response:", { ok: res.ok, ...data });
      if (data.success && data.paymentStatus === "success") {
        if (orderPlacedRef.current) return;
        orderPlacedRef.current = true;
        closeSocket();
        setPaymentVerified(true);
        console.log("[Fonepay] Payment confirmed by backend, placing order");
        submitOrderToDatabase(token);
      } else if (silent) {
        // background check: stay quiet until paid
      } else if (!res.ok) {
        setQrError(data.error || "Verification failed. Please try again.");
      } else {
        setQrError("Payment not detected yet. If you have paid, wait a few seconds and press Check Status again.");
      }
    } catch {
      if (!silent) setQrError("Verification request failed. Please press Check Status again.");
    } finally {
      if (!silent) setIsCheckingPayment(false);
    }
  };

  const connectWebSocket = (wsUrl: string, token: string) => {
    closeSocket();
    setWsState("connecting");
    try {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      socket.onopen = () => {
        console.log("[Fonepay] WebSocket connected");
        setWsState("open");
      };
      socket.onmessage = (event) => {
        console.log("[Fonepay] WS message:", event.data);
        setLastWsMessage(String(event.data).slice(0, 400));
        try {
          const msg = JSON.parse(event.data);
          let status = msg;
          if (typeof msg.transactionStatus === "string") {
            try {
              status = JSON.parse(msg.transactionStatus);
            } catch {
              status = msg;
            }
          }
          console.log("[Fonepay] WS parsed status:", status);
          const isTrue = (v: unknown) => v === true || String(v).toLowerCase() === "true";
          const scanText = `${status.message ?? ""} ${status.status ?? ""} ${status.transactionStatus ?? ""}`;
          if (
            isTrue(status.qrVerified) ||
            isTrue(status.scanned) ||
            isTrue(status.isScanned) ||
            (/scan|verified/i.test(scanText) && !/fail|invalid|error/i.test(scanText))
          ) {
            console.log("[Fonepay] Detected: QR scanned");
            setQrScanned(true);
          }
          const paid =
            status.paymentSuccess === true ||
            String(status.status ?? "").toLowerCase() === "success" ||
            status.paymentStatus === "SUCCESS";
          // Don't trust the socket alone: the backend re-verifies with Fonepay.
          if (paid) {
            console.log("[Fonepay] Detected: payment success on websocket, verifying with backend");
            verifyPayment(token);
          }
        } catch (e) {
          console.error("[Fonepay] WS message parse error", e);
        }
      };
      socket.onerror = (e) => {
        console.warn("[Fonepay] WebSocket error; falling back to background checks", e);
        setWsState("closed");
      };
      socket.onclose = (e) => {
        console.log("[Fonepay] WebSocket closed", e.code, e.reason);
        setWsState("closed");
      };
    } catch (e) {
      console.warn("[Fonepay] WebSocket failed to connect", e);
      setWsState("closed");
    }
  };

  // Fallback: if the live connection isn't open, quietly check with Fonepay every few seconds.
  useEffect(() => {
    if (!showQrModal || paymentVerified || qrExpired || !paymentToken) return;
    if (wsState === "open" || wsState === "connecting") return;
    const poll = setInterval(() => verifyPayment(paymentToken, true), 5000);
    return () => clearInterval(poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showQrModal, paymentVerified, qrExpired, paymentToken, wsState]);

  const handleVerifyPaymentStatus = () => verifyPayment(paymentToken);

  const submitOrderToDatabase = async (token?: string) => {
    setIsSubmitting(true);
    try {
      const orderPayload = {
        customerName: formData.customerName,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        deliveryAddress: formData.deliveryAddress,
        district: formData.district || null,
        specialRequest: formData.specialRequest,
        paymentMethod: formData.paymentMethod,
        paymentToken: token,
        orderItems: cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          productPrice: item.productPrice,
          productQuantity: item.productQuantity,
          selectedColor: item.selectedColor?.name,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      console.log("[Order] Create response:", { ok: res.ok, success: data.success, orderId: data.orderId, error: data.error });
      if (data.success && data.orderId) {
        clearCart();
        router.push(`/track/${data.orderId}?success=true`);
      } else {
        orderPlacedRef.current = false;
        setPaymentVerified(false);
        toast.error(data.error || "Order submission failed. Please try again.");
      }
    } catch (error: any) {
      orderPlacedRef.current = false;
      setPaymentVerified(false);
      toast.error("Failed to submit order. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-[#E8DED2] text-[#111111] flex items-center justify-center mx-auto mb-4 border border-[#E5E5E5]">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-[#111111]">Your bag is empty</h1>
        <p className="text-sm text-[#666666] mt-2 max-w-sm mx-auto">
          Add some lovely dresses or co-ords to your bag before proceeding to checkout.
        </p>
        <Link
          href="/"
          className="inline-block mt-6 px-8 py-3 rounded-full bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm shadow-2xs transition"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-8 space-y-4">
        <Breadcrumb
          items={[
            { label: "Products", href: "/products" },
            { label: "Checkout" },
          ]}
        />
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#292929]">
            Secure Checkout
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#111111] mt-1">
            Complete Your Order
          </h1>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Customer & Delivery Form */}
          <div className="lg:col-span-7 space-y-8">
            {/* Contact Details Card */}
            <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-3xl border border-[#E5E5E5] shadow-2xs space-y-6">
              <h2 className="text-lg font-serif font-bold text-[#111111] pb-2 border-b border-[#E5E5E5] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#E8DED2] text-[#292929] text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span>Contact & Customer Information</span>
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormData({ ...formData, customerName: e.target.value })
                    }
                    placeholder="e.g. Aayushma Shrestha"
                    className={`w-full px-4 py-3 rounded-xl border bg-[#F8F5F0] text-[#171717] text-sm focus:outline-none transition ${
                      errors.customerName
                        ? "border-[#B84A52] focus:ring-2 focus:ring-[#E8DED2] bg-[#E8DED2]/30"
                        : "border-[#E5E5E5] focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2]"
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-[#B84A52] mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, phoneNumber: e.target.value })
                      }
                      placeholder="98XXXXXXXX"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#F8F5F0] text-[#171717] text-sm focus:outline-none transition ${
                        errors.phoneNumber
                          ? "border-[#B84A52] focus:ring-2 focus:ring-[#E8DED2] bg-[#E8DED2]/30"
                          : "border-[#E5E5E5] focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2]"
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p className="text-xs text-[#B84A52] mt-1">{errors.phoneNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Email Address * (For order receipts)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="name@example.com"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#F8F5F0] text-[#171717] text-sm focus:outline-none transition ${
                        errors.email
                          ? "border-[#B84A52] focus:ring-2 focus:ring-[#E8DED2] bg-[#E8DED2]/30"
                          : "border-[#E5E5E5] focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2]"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-[#B84A52] mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Address Card */}
            <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-3xl border border-[#E5E5E5] shadow-2xs space-y-6">
              <h2 className="text-lg font-serif font-bold text-[#111111] pb-2 border-b border-[#E5E5E5] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#E8DED2] text-[#292929] text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span>Delivery Location</span>
              </h2>

              {/* District Selection */}
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  District *
                </label>
                <DistrictSelect
                  value={formData.district}
                  charges={districtCharges}
                  onChange={(selectedDistrict) => {
                    setFormData((prev) => {
                      const updated = { ...prev, district: selectedDistrict };
                      if (
                        selectedDistrict &&
                        !getDistrictRate(districtCharges, selectedDistrict).cod &&
                        prev.paymentMethod === "cash_on_delivery"
                      ) {
                        updated.paymentMethod = "fonepay";
                      }
                      return updated;
                    });
                  }}
                  placeholder="Search and select your district (e.g. Kathmandu, Kaski, Jhapa, Morang)..."
                  error={errors.district}
                />
                {errors.district ? (
                  <p className="text-xs text-[#B84A52] mt-1">{errors.district}</p>
                ) : (
                  <p className="text-[11px] text-[#666666] mt-1">
                    {formData.district
                      ? `Delivery charge for ${formData.district}: Rs. ${deliveryFee.toLocaleString()}`
                      : "Select your district to see the delivery charge."}
                  </p>
                )}
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Street / Detailed Address *
                </label>
                <input
                  type="text"
                  value={formData.deliveryAddress}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryAddress: e.target.value })
                  }
                  placeholder="e.g. Ward 4, Baluwatar, Near Embassy, House #12"
                  className={`w-full px-4 py-3 rounded-xl border bg-[#F8F5F0] text-[#171717] text-sm focus:outline-none transition ${
                    errors.deliveryAddress
                      ? "border-[#B84A52] focus:ring-2 focus:ring-[#E8DED2] bg-[#E8DED2]/30"
                      : "border-[#E5E5E5] focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2]"
                  }`}
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-[#B84A52] mt-1">{errors.deliveryAddress}</p>
                )}
              </div>

              {/* Special Request / Description */}
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Special Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.specialRequest}
                  onChange={(e) =>
                    setFormData({ ...formData, specialRequest: e.target.value })
                  }
                  placeholder="e.g. Please deliver after 2 PM or call before arrival"
                  className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] bg-[#F8F5F0] text-[#171717] text-sm focus:outline-none focus:border-[#292929] focus:ring-2 focus:ring-[#E8DED2] transition"
                />
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-3xl border border-[#E5E5E5] shadow-2xs space-y-6">
              <h2 className="text-lg font-serif font-bold text-[#111111] pb-2 border-b border-[#E5E5E5] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#E8DED2] text-[#292929] text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <span>Payment Method</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Fonepay Option */}
                {fonepayEnabled && (
                <label
                  className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 cursor-pointer transition-all ${
                    formData.paymentMethod === "fonepay"
                      ? "border-[#292929] bg-[#E8DED2]/50"
                      : "border-[#E5E5E5] hover:border-[#111111] bg-[#FFFFFF]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="fonepay"
                    checked={formData.paymentMethod === "fonepay"}
                    onChange={() =>
                      setFormData({ ...formData, paymentMethod: "fonepay" })
                    }
                    className="accent-[#292929] w-4 h-4 shrink-0"
                  />
                  <div className="flex items-center">
                    <img
                      src="/fonepaylogo.png"
                      alt="Fonepay"
                      className="h-8 max-w-[130px] object-contain"
                    />
                  </div>
                </label>
                )}

                {/* Cash on Delivery Option */}
                {(() => {
                  const isCodDisabled = !codAllowed;
                  return (
                    <label
                      className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3.5 transition-all ${
                        isCodDisabled
                          ? "border-[#E5E5E5] bg-[#F8F5F0] opacity-50 cursor-not-allowed select-none"
                          : formData.paymentMethod === "cash_on_delivery"
                          ? "border-[#292929] bg-[#E8DED2]/50 cursor-pointer"
                          : "border-[#E5E5E5] hover:border-[#111111] bg-[#FFFFFF] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cash_on_delivery"
                          disabled={isCodDisabled}
                          checked={formData.paymentMethod === "cash_on_delivery" && !isCodDisabled}
                          onChange={() => {
                            if (!isCodDisabled) {
                              setFormData({ ...formData, paymentMethod: "cash_on_delivery" });
                            }
                          }}
                          className="accent-[#292929] w-4 h-4 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
                        />
                        <div className="flex items-center gap-2 font-semibold text-sm text-[#111111]">
                          <Banknote className={`w-5 h-5 shrink-0 ${isCodDisabled ? "text-[#666666]/50" : "text-[#292929]"}`} />
                          <span className={isCodDisabled ? "text-[#666666]" : ""}>Cash on Delivery</span>
                        </div>
                      </div>

                      {isCodDisabled && (
                        <span className="text-[10px] font-semibold text-[#B84A52] bg-[#E8DED2] border border-[#E5E5E5] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                          Unavailable outside valley
                        </span>
                      )}
                    </label>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Right Column: Order Items Summary & Checkout Button */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-3xl border border-[#E5E5E5] shadow-sm space-y-6">
              <h2 className="text-lg font-serif font-bold text-[#111111] pb-3 border-b border-[#E5E5E5] flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-xs font-medium text-[#292929] bg-[#E8DED2] border border-[#E5E5E5] px-2.5 py-1 rounded-full">
                  {cart.length} {cart.length === 1 ? "design" : "designs"}
                </span>
              </h2>

              {/* Items List */}
              <div className="divide-y divide-[#E5E5E5]/60 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedColor?.name}`}
                    className="py-3.5 flex items-center gap-3.5"
                  >
                    <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[#E8DED2] shrink-0 border border-[#E5E5E5]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#111111]">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                      )}
                      <span className="absolute bottom-0 right-0 bg-[#111111] text-[#F8F5F0] text-[10px] px-1 rounded-tl font-bold">
                        x{item.productQuantity}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs font-semibold text-[#111111] truncate">
                          {item.productName}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedColor?.name)}
                          className="p-1 text-[#666666] hover:text-[#B84A52] transition rounded"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.selectedColor && (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-[#666666]">
                            {item.selectedColor.name}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-[#E5E5E5] rounded-lg bg-[#F8F5F0]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.productQuantity - 1,
                                item.selectedColor?.name
                              )
                            }
                            className="p-1 text-[#111111] hover:text-[#292929] hover:bg-[#E8DED2] rounded transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-[#171717] min-w-5 text-center">
                            {item.productQuantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.productQuantity + 1,
                                item.selectedColor?.name
                              )
                            }
                            className="p-1 text-[#111111] hover:text-[#292929] hover:bg-[#E8DED2] rounded transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-xs font-semibold text-[#292929]">
                          Rs. {(item.productPrice * item.productQuantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="border-t border-[#E5E5E5] pt-4 space-y-2 text-sm text-[#171717]">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#111111]">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1">
                    <span>Delivery Charge</span>
                    {formData.district && (
                      <span className="text-[10px] text-[#292929] font-semibold uppercase">
                        ({formData.district})
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-[#111111]">
                    Rs. {deliveryFee.toLocaleString()}
                  </span>
                </div>

                <div className="border-t border-[#E5E5E5] pt-3 flex justify-between items-baseline text-base font-bold text-[#111111]">
                  <span>Grand Total</span>
                  <span className="text-xl text-[#292929]">
                    Rs. {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 rounded-2xl bg-[#111111] hover:bg-[#292929] text-white font-medium text-sm shadow-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : formData.paymentMethod === "fonepay" ? (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>Proceed to Fonepay Payment</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Cash on Delivery Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-[11px] text-stone-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Safe 256-bit SSL encrypted checkout</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Fonepay Dynamic QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden my-auto">
            <button
              onClick={closeQrModal}
              aria-label="Close"
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-4 sm:p-5 space-y-3">
              {/* QR card */}
              <div className="rounded-3xl border-2 border-dashed border-[#111111]/60 bg-[#E8DED2]/40 px-4 py-4 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/fonepaylogo.png" alt="Fonepay" className="h-8 w-auto mx-auto" />
                <p className="mt-2 text-sm font-extrabold tracking-tight text-[#111111] uppercase">Stock Sell Clothing</p>
                {merchantCode && (
                  <p className="text-xs text-slate-500">
                    Merchant ID: <span className="font-mono font-semibold text-slate-700">{merchantCode}</span>
                  </p>
                )}

                <div className={`mt-3 inline-block p-2.5 bg-white rounded-2xl shadow-md ${qrExpired ? "opacity-30 blur-[2px]" : ""}`}>
                  <QRCodeSVG value={qrString} size={170} level="M" includeMargin={false} />
                </div>

                {/* Live status */}
                <div className="mt-2 flex items-center justify-center gap-2 text-xs font-bold">
                  {paymentVerified ? (
                    <span className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle className="w-5 h-5" /> Payment received! Placing your order...
                    </span>
                  ) : qrExpired ? (
                    <span className="flex items-center gap-2 text-rose-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> QR expired
                    </span>
                  ) : qrScanned ? (
                    <span className="flex items-center gap-2 text-amber-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                      QR scanned — complete the payment in your app
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse" /> Awaiting QR scan...
                    </span>
                  )}
                </div>
                {process.env.NODE_ENV !== "production" && lastWsMessage && (
                  <p className="mt-1 text-[9px] font-mono text-slate-400 break-all">WS: {lastWsMessage}</p>
                )}
                {!paymentVerified && !qrExpired && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    {wsState === "open"
                      ? "Live updates connected"
                      : wsState === "connecting"
                      ? "Connecting to live updates..."
                      : "Live updates unavailable — checking automatically every few seconds"}
                  </p>
                )}
              </div>

              {/* Amount */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 py-2 text-center">
                <p className="text-[10px] font-bold tracking-widest text-slate-500">AMOUNT TO PAY</p>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">NPR {qrAmount.toLocaleString()}</p>
              </div>

              {/* Countdown */}
              <div className="rounded-2xl bg-slate-50 py-2 flex items-center justify-center gap-2.5 text-slate-700 text-sm font-semibold">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Valid for</span>
                <span className="font-mono text-base font-extrabold text-red-600">
                  {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
                </span>
              </div>

              <div className="rounded-2xl border border-slate-100 py-2 px-4 flex items-center gap-3 text-xs text-slate-600">
                <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Supported by all Nepal mobile banking apps and wallets.</span>
              </div>

              {qrError && !paymentVerified && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-center">{qrError}</p>
              )}

              {/* Action */}
              {!paymentVerified &&
                (qrExpired ? (
                  <button
                    type="button"
                    onClick={startFonepayPayment}
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-[#292929] hover:from-red-700 hover:to-[#111111] text-white font-bold shadow-lg shadow-red-200 transition flex items-center justify-center gap-2 text-sm disabled:opacity-70 cursor-pointer"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    <span>Generate New QR</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleVerifyPaymentStatus}
                    disabled={isCheckingPayment}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-[#292929] hover:from-red-700 hover:to-[#111111] text-white font-bold shadow-lg shadow-red-200 transition flex items-center justify-center gap-2 text-sm disabled:opacity-70 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${isCheckingPayment ? "animate-spin" : ""}`} />
                    <span>{isCheckingPayment ? "Checking with Fonepay..." : "Check Payment Status"}</span>
                  </button>
                ))}
            </div>

            <div className="border-t border-slate-100 py-2.5 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Secured via Fonepay Nepal Payment Network</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
