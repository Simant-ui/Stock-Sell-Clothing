"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Package,
  Layers,
  ShoppingBag,
  Settings as SettingsIcon,
  LogOut,
  ShieldCheck,
  LayoutTemplate,
  Mail,
  LayoutDashboard,
  Menu,
  Store,
} from "lucide-react";

export type AdminTab =
  | "dashboard"
  | "products"
  | "categories"
  | "sections"
  | "orders"
  | "messages"
  | "settings";

export const ADMIN_NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "sections", label: "Homepage Sections", icon: LayoutTemplate },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "settings", label: "Settings", icon: SettingsIcon },
] as const;

interface AdminShellProps {
  activeTab: AdminTab;
  onSelect: (tab: AdminTab) => void;
  /** Optional badge counts per tab (messages = unread). */
  counts?: Partial<Record<AdminTab, number>>;
  adminEmail: string;
  onLogout: () => void;
  children: React.ReactNode;
}

/** Sidebar + content offset shared by all admin screens. */
export function AdminShell({ activeTab, onSelect, counts = {}, adminEmail, onLogout, children }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navItems = ADMIN_NAV.map((n) => ({ ...n, count: counts[n.id] ?? null }));

  return (
    <div className={`min-h-screen bg-stone-50 ${collapsed ? "lg:pl-20" : "lg:pl-64"} transition-[padding] duration-200`}>
  {/* Sidebar */}
  <aside
    className={`lg:fixed lg:inset-y-0 lg:left-0 ${
      collapsed ? "lg:w-20" : "lg:w-64"
    } bg-white border-r border-stone-200 text-stone-700 flex flex-col transition-[width] duration-200 z-30`}
  >
    <div className="px-4 h-16 flex items-center justify-between gap-3 border-b border-stone-100">
      <Link href="/admin" className="flex items-center min-w-0">
        {!collapsed ? (
          <p className="font-serif font-bold text-xl text-stone-900 truncate tracking-tight">Stock Sell Clothing</p>
        ) : (
          <p className="font-serif font-bold text-lg text-[#111111]">DH</p>
        )}
      </Link>
      <button
        onClick={() => setCollapsed((v) => !v)}
        aria-label="Toggle sidebar"
        className="hidden lg:flex p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>
    </div>

    {!collapsed && (
      <div className="hidden lg:block px-3 pt-3">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm">
          <Store className="w-4 h-4 text-stone-500 shrink-0" />
          <span className="truncate font-medium text-stone-800">Stock Sell Clothing Couture</span>
        </div>
      </div>
    )}

    <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto lg:flex-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            } ${
              active
                ? "bg-[#F8F5F0] text-[#111111]"
                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            <span className={`flex-1 text-left ${collapsed ? "lg:hidden" : ""}`}>{item.label}</span>
            {item.count !== null && item.count > 0 && (
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${collapsed ? "lg:hidden" : ""} ${
                  active ? "bg-[#111111] text-white" : "bg-stone-100 text-stone-600"
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </nav>

    <div className="hidden lg:flex items-center gap-3 p-3 border-t border-stone-100">
      <div className="w-9 h-9 rounded-full bg-[#E8DED2] text-[#111111] flex items-center justify-center font-bold text-sm shrink-0">
        {(adminEmail || "A").charAt(0).toUpperCase()}
      </div>
      {!collapsed && (
        <>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-stone-900 truncate">
              {adminEmail.split("@")[0] || "admin"}
            </p>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              <ShieldCheck className="w-3 h-3" /> Super Admin
            </span>
          </div>
          <button
            onClick={onLogout}
            title="Sign Out"
            className="p-2 rounded-lg text-stone-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  </aside>

      {children}
    </div>
  );
}
