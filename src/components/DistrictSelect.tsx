"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { MapPin, ChevronDown, Check, X } from "lucide-react";
import { NEPAL_DISTRICTS, isInsideValleyDistrict, type DistrictCharges, getDistrictRate } from "@/lib/districts";

interface DistrictSelectProps {
  value: string;
  onChange: (district: string, suggestedZone?: "inside_valley" | "outside_valley") => void;
  placeholder?: string;
  error?: string;
  className?: string;
  charges?: DistrictCharges;
}

export function DistrictSelect({
  value,
  onChange,
  placeholder = "Type or select district (e.g. Kathmandu, Kaski, Chitwan)...",
  error,
  className = "",
  charges,
}: DistrictSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync internal search term when external value changes
  useEffect(() => {
    if (value) {
      setSearchTerm(value);
    } else {
      setSearchTerm("");
    }
  }, [value]);

  // Click outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        // Reset display to current value if not submitted
        if (value) {
          setSearchTerm(value);
        } else {
          setSearchTerm("");
        }
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [value]);

  // Districts the admin has disabled are hidden from the storefront.
  const availableDistricts = useMemo(
    () => NEPAL_DISTRICTS.filter((d) => getDistrictRate(charges, d).enabled),
    [charges]
  );

  const filteredDistricts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q || q === value.toLowerCase()) {
      return availableDistricts;
    }
    return availableDistricts.filter((d) => d.toLowerCase().includes(q));
  }, [searchTerm, value, availableDistricts]);

  const handleSelect = (district: string) => {
    setSearchTerm(district);
    const suggestedZone = isInsideValleyDistrict(district) ? "inside_valley" : "outside_valley";
    onChange(district, suggestedZone);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchTerm("");
    onChange("");
    setOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Modern Searchable Input Field */}
      <div
        className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border bg-[#FFFFFF] transition-all shadow-2xs ${
          error
            ? "border-[#B84A52] ring-2 ring-[#E8DED2] bg-[#E8DED2]/30"
            : open
            ? "border-[#292929] ring-2 ring-[#E8DED2]"
            : "border-[#E5E5E5] hover:border-[#111111]"
        }`}
      >
        <MapPin className="w-4 h-4 text-[#111111] shrink-0" />

        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!open) setOpen(true);
          }}
          className="w-full text-sm text-[#171717] placeholder:text-[#666666]/60 bg-transparent border-0 outline-none p-0 focus:ring-0"
        />

        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span className="hidden sm:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E8DED2] text-[#111111] border border-[#E5E5E5]">
              Rs. {getDistrictRate(charges, value).charge.toLocaleString()}
            </span>
          )}

          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-100 transition border-0 bg-transparent cursor-pointer"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setOpen((prev) => !prev);
              if (!open) inputRef.current?.focus();
            }}
            className="p-1 text-stone-400 hover:text-stone-600 rounded border-0 bg-transparent cursor-pointer"
            tabIndex={-1}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                open ? "rotate-180 text-[#292929]" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown Options Menu */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#FFFFFF] rounded-2xl border border-[#E5E5E5] shadow-lg overflow-hidden z-50 animate-in fade-in-50 zoom-in-98 duration-100">
          {/* List Header */}
          <div className="px-3.5 py-1.5 text-[10px] font-semibold text-stone-400 uppercase tracking-wider bg-stone-50/80 border-b border-stone-100 flex justify-between items-center">
            <span>
              {searchTerm && searchTerm !== value
                ? `Matching districts (${filteredDistricts.length})`
                : "Districts (A–Z)"}
            </span>
            <span className="text-[9px] text-stone-400">Nepal Delivery</span>
          </div>

          {/* Scrollable Items */}
          <div className="max-h-56 overflow-y-auto p-1 space-y-0.5">
            {filteredDistricts.length === 0 ? (
              <div className="py-6 px-4 text-center">
                <p className="text-xs text-stone-500">No district found matching &quot;{searchTerm}&quot;</p>
                <p className="text-[11px] text-stone-400 mt-1">Please check your spelling</p>
              </div>
            ) : (
              filteredDistricts.map((district) => {
                const isSelected = value === district;
                const rate = getDistrictRate(charges, district).charge;

                return (
                  <button
                    key={district}
                    type="button"
                    onClick={() => handleSelect(district)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition cursor-pointer border-0 outline-none ${
                      isSelected
                        ? "bg-[#111111] text-white font-semibold shadow-2xs"
                        : "text-[#171717] hover:bg-[#E8DED2] hover:text-[#111111] bg-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={isSelected ? "font-bold" : "font-normal"}>{district}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-[#E8DED2] text-[#111111] font-semibold"
                        }`}
                      >
                        Rs. {rate.toLocaleString()}
                      </span>
                    </div>

                    {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
