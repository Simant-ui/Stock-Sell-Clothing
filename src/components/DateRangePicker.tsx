"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  RotateCcw,
} from "lucide-react";

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  onClear?: () => void;
  className?: string;
  buttonClassName?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISODate(str: string): Date | null {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatDateDisplay(dateStr: string): string {
  const d = parseISODate(dateStr);
  if (!d) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function DateRangePicker({
  value,
  onChange,
  onClear,
  className = "",
  buttonClassName = "",
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Staged selection before user hits Apply
  const [stagedStart, setStagedStart] = useState<string>(value.startDate || "");
  const [stagedEnd, setStagedEnd] = useState<string>(value.endDate || "");
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({ right: 0, left: "auto" });

  // Active view month (left calendar in dual view)
  const today = new Date();
  const initialViewDate = parseISODate(value.startDate) || today;
  const [viewYear, setViewYear] = useState(initialViewDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialViewDate.getMonth());

  // Automatically calculate whether popover should open to the left, right, or clamp inside viewport
  useEffect(() => {
    if (!open) return;
    const calculatePosition = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const isMobile = viewportWidth < 768;
      const estimatedWidth = isMobile ? Math.min(340, viewportWidth - 24) : 710;

      const spaceRight = viewportWidth - rect.left - 16;
      const spaceLeft = rect.right - 16;

      if (spaceRight >= estimatedWidth) {
        setPopoverStyle({ left: 0, right: "auto" });
      } else if (spaceLeft >= estimatedWidth) {
        setPopoverStyle({ right: 0, left: "auto" });
      } else {
        const maxLeft = viewportWidth - rect.left - estimatedWidth - 16;
        const minLeft = 16 - rect.left;
        const clampedLeft = Math.max(minLeft, Math.min(0, maxLeft));
        setPopoverStyle({ left: `${clampedLeft}px`, right: "auto" });
      }
    };

    calculatePosition();
    window.addEventListener("resize", calculatePosition);
    return () => window.removeEventListener("resize", calculatePosition);
  }, [open]);

  // Sync staged state whenever open state or external value changes
  useEffect(() => {
    if (open) {
      setStagedStart(value.startDate || "");
      setStagedEnd(value.endDate || "");
      setHoveredDate(null);
      const active = parseISODate(value.startDate) || new Date();
      setViewYear(active.getFullYear());
      setViewMonth(active.getMonth());
    }
  }, [open, value]);

  // Click outside and escape listeners
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Right calendar month calculation
  const rightYear = viewMonth === 11 ? viewYear + 1 : viewYear;
  const rightMonth = viewMonth === 11 ? 0 : viewMonth + 1;

  // Day click logic
  const handleDayClick = (isoString: string) => {
    if (!stagedStart || (stagedStart && stagedEnd)) {
      // Start a new range
      setStagedStart(isoString);
      setStagedEnd("");
    } else if (stagedStart && !stagedEnd) {
      // We already have a start date
      if (isoString < stagedStart) {
        // If clicked earlier, make it the new start
        setStagedStart(isoString);
        setStagedEnd("");
      } else {
        // Valid end date
        setStagedEnd(isoString);
        setHoveredDate(null);
      }
    }
  };

  // Quick Preset handlers
  const handlePreset = (preset: "today" | "yesterday" | "last7" | "last30" | "thisMonth" | "lastMonth") => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    let start = "";
    let end = toISODate(now);

    if (preset === "today") {
      start = toISODate(now);
      end = toISODate(now);
    } else if (preset === "yesterday") {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      start = toISODate(y);
      end = toISODate(y);
    } else if (preset === "last7") {
      const p = new Date(now);
      p.setDate(p.getDate() - 6);
      start = toISODate(p);
    } else if (preset === "last30") {
      const p = new Date(now);
      p.setDate(p.getDate() - 29);
      start = toISODate(p);
    } else if (preset === "thisMonth") {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      start = toISODate(first);
    } else if (preset === "lastMonth") {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      start = toISODate(first);
      end = toISODate(last);
    }

    setStagedStart(start);
    setStagedEnd(end);
    const startDateObj = parseISODate(start);
    if (startDateObj) {
      setViewYear(startDateObj.getFullYear());
      setViewMonth(startDateObj.getMonth());
    }
  };

  const handleApply = () => {
    if (!stagedStart) return;
    const finalEnd = stagedEnd || stagedStart;
    onChange({ startDate: stagedStart, endDate: finalEnd });
    setOpen(false);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setStagedStart("");
    setStagedEnd("");
    onChange({ startDate: "", endDate: "" });
    if (onClear) onClear();
    setOpen(false);
  };

  const hasValue = Boolean(value.startDate || value.endDate);

  const displayText = (() => {
    if (!hasValue) return "Filter by Date Range";
    if (value.startDate && value.endDate) {
      if (value.startDate === value.endDate) return formatDateDisplay(value.startDate);
      return `${formatDateDisplay(value.startDate)} – ${formatDateDisplay(value.endDate)}`;
    }
    if (value.startDate) return `From ${formatDateDisplay(value.startDate)}`;
    return `Up to ${formatDateDisplay(value.endDate)}`;
  })();

  // Render month grid helper
  const renderMonth = (year: number, month: number, isLeft: boolean) => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const todayStr = toISODate(today);

    // Dynamic active range considering hover
    const effectiveEnd = stagedEnd || (stagedStart && hoveredDate && hoveredDate >= stagedStart ? hoveredDate : "");

    const days = [];
    // Leading blank slots
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`blank-${i}`} className="w-9 h-9" />);
    }

    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const currentD = new Date(year, month, day);
      const iso = toISODate(currentD);

      const isStart = iso === stagedStart;
      const isEnd = iso === (stagedEnd || (stagedStart && !stagedEnd && hoveredDate === iso ? hoveredDate : ""));
      const isSelectedSingle = isStart && (stagedEnd === stagedStart || !stagedEnd);
      const isInRange =
        stagedStart && effectiveEnd && iso > stagedStart && iso < effectiveEnd;
      const isToday = iso === todayStr;

      let cellStyle = "text-stone-700 hover:bg-[#F8F5F0] hover:text-[#111111]";
      let containerStyle = "";

      if (isStart && isEnd) {
        cellStyle = "bg-gradient-to-r from-[#111111] to-[#292929] text-white font-bold shadow-md shadow-black/10";
        containerStyle = "rounded-full";
      } else if (isStart) {
        cellStyle = "bg-gradient-to-r from-[#111111] to-[#292929] text-white font-bold rounded-full shadow-md shadow-black/10 z-10";
        containerStyle = effectiveEnd ? "bg-[#E8DED2]/60 rounded-l-full" : "rounded-full";
      } else if (isEnd) {
        cellStyle = "bg-gradient-to-r from-[#111111] to-[#292929] text-white font-bold rounded-full shadow-md shadow-black/10 z-10";
        containerStyle = stagedStart ? "bg-[#E8DED2]/60 rounded-r-full" : "rounded-full";
      } else if (isInRange) {
        cellStyle = "text-[#171717] font-semibold";
        containerStyle = "bg-[#E8DED2]/60";
      }

      days.push(
        <div
          key={iso}
          className={`w-9 h-9 flex items-center justify-center p-0.5 relative transition-colors ${containerStyle}`}
        >
          <button
            type="button"
            onClick={() => handleDayClick(iso)}
            onMouseEnter={() => {
              if (stagedStart && !stagedEnd) setHoveredDate(iso);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${cellStyle} ${
              isToday && !isStart && !isEnd ? "border border-[#A89B8C] font-semibold text-[#111111]" : ""
            }`}
          >
            {day}
          </button>
        </div>
      );
    }

    return (
      <div className="w-[252px] shrink-0 select-none">
        {/* Month Header */}
        <div className="flex items-center justify-between px-1 mb-3">
          {isLeft ? (
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-7 h-7" />
          )}

          <span className="text-sm font-serif font-bold text-stone-900">
            {MONTH_NAMES[month]} {year}
          </span>

          {!isLeft ? (
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-7 h-7 md:hidden">
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Weekday Names */}
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(7, 36px)" }}
          className="text-center mb-1.5"
        >
          {WEEKDAYS.map((w) => (
            <div key={w} className="w-9 text-[11px] font-semibold text-stone-400 flex items-center justify-center">
              {w}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(7, 36px)" }}
          className="gap-y-1"
        >
          {days}
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`group flex items-center gap-2.5 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border transition-all duration-150 select-none shadow-2xs ${
          hasValue
            ? "bg-[#F8F5F0]/70 border-[#A89B8C] text-[#111111] font-medium hover:bg-[#F8F5F0]"
            : "bg-white border-stone-200 text-stone-700 hover:border-[#A89B8C] hover:bg-stone-50/70"
        } ${buttonClassName}`}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <CalendarIcon
          className={`w-4 h-4 shrink-0 transition-colors ${
            hasValue ? "text-[#111111]" : "text-stone-400 group-hover:text-[#666666]"
          }`}
        />
        <span className="truncate max-w-[230px]">{displayText}</span>

        {hasValue && (
          <span
            onClick={handleClear}
            className="ml-1 p-0.5 rounded-md text-[#A89B8C] hover:text-[#292929] hover:bg-[#E8DED2]/80 transition cursor-pointer"
            title="Clear date range"
            role="button"
            aria-label="Clear date range"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {/* Complete Custom Popover Calendar */}
      {open && (
        <div
          style={popoverStyle}
          className="absolute mt-2 z-50 bg-white rounded-3xl border border-stone-200/90 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 w-max max-w-[calc(100vw-2rem)]"
        >
          <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-stone-100">
            {/* Presets Sidebar */}
            <div className="p-4 bg-stone-50/50 w-full md:w-40 shrink-0 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2.5 px-1">
                  Quick Select
                </p>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-1">
                  {[
                    { label: "Today", key: "today" },
                    { label: "Yesterday", key: "yesterday" },
                    { label: "Last 7 Days", key: "last7" },
                    { label: "Last 30 Days", key: "last30" },
                    { label: "This Month", key: "thisMonth" },
                    { label: "Last Month", key: "lastMonth" },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handlePreset(preset.key as any)}
                      className="w-full text-left px-3 py-1.5 text-xs rounded-xl font-medium text-stone-600 hover:text-[#111111] hover:bg-[#F8F5F0] transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {hasValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>

            {/* Calendars Container */}
            <div className="p-4 sm:p-5">
              <div className="flex flex-col md:flex-row gap-4">
                {renderMonth(viewYear, viewMonth, true)}
                <div className="hidden md:block">
                  {renderMonth(rightYear, rightMonth, false)}
                </div>
              </div>

              {/* Selection Summary & Action Footer */}
              <div className="mt-5 pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-stone-500 font-medium">
                  {stagedStart ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#111111]" />
                      <span>
                        <strong className="text-stone-800">{formatDateDisplay(stagedStart)}</strong>
                        {stagedEnd && stagedEnd !== stagedStart && (
                          <>
                            {" "}→ <strong className="text-stone-800">{formatDateDisplay(stagedEnd)}</strong>
                          </>
                        )}
                        {!stagedEnd && <span className="text-stone-400"> (Select end date)</span>}
                      </span>
                    </div>
                  ) : (
                    <span>Please click a date to begin range selection</span>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApply}
                    disabled={!stagedStart}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#111111] to-[#292929] hover:from-[#292929] hover:to-[#111111] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md shadow-black/10 transition-all active:scale-95 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Apply Filter</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
