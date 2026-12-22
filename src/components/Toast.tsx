"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  leaving: boolean;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DURATION = 3500;
const EXIT_MS = 250;

const STYLES: Record<ToastType, { icon: typeof Info; accent: string; bar: string; iconBg: string }> = {
  success: { icon: CheckCircle2, accent: "text-emerald-700", bar: "bg-emerald-600", iconBg: "bg-emerald-50" },
  error: { icon: AlertCircle, accent: "text-[#B84A52]", bar: "bg-[#B84A52]", iconBg: "bg-[#E8DED2]" },
  info: { icon: Info, accent: "text-[#292929]", bar: "bg-[#111111]", iconBg: "bg-[#E8DED2]" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const nextId = useRef(0);

  useEffect(() => setMounted(true), []);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), EXIT_MS);
  }, []);

  const push = useCallback(
    (type: ToastType, message: string) => {
      const id = nextId.current++;
      setToasts((t) => [...t.slice(-3), { id, type, message, leaving: false }]);
      setTimeout(() => dismiss(id), DURATION);
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (m) => push("success", m),
      error: (m) => push("error", m),
      info: (m) => push("info", m),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
      <div
        aria-live="polite"
        className="flex flex-col gap-3 pointer-events-none"
        style={{
          position: "fixed",
          bottom: 20,
          right: 16,
          zIndex: 2000,
          width: "min(24rem, calc(100vw - 2rem))",
        }}
      >
        {toasts.map((t) => {
          const { icon: Icon, accent, bar, iconBg } = STYLES[t.type];
          return (
            <div
              key={t.id}
              role={t.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-lg shadow-[#171717]/10 pl-4 pr-3 py-3.5 ${
                t.leaving ? "toast-out" : "toast-in"
              }`}
            >
              <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconBg} ${accent}`}>
                <Icon className="w-4 h-4" />
              </span>
              <p className="flex-1 text-sm font-medium text-[#171717] pt-1 break-words">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="p-1 rounded-md text-[#666666] hover:text-[#111111] hover:bg-[#E8DED2] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <span
                className={`absolute bottom-0 left-0 h-0.5 w-full origin-left toast-progress ${bar}`}
                style={{ animationDuration: `${DURATION}ms` }}
              />
            </div>
          );
        })}
      </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
