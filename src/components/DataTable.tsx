"use client";

import { Fragment, useEffect, useState } from "react";
import { Search } from "lucide-react";

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  emptyText?: string;
  /** Optional extra row rendered under a row (e.g. expanded message). Return null for none. */
  renderExpanded?: (row: T) => React.ReactNode;
}

/** Generic table with infinite scroll: calls onLoadMore when the bottom sentinel becomes visible. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  hasMore = false,
  onLoadMore,
  emptyText = "No records found.",
  renderExpanded,
}: DataTableProps<T>) {
  const [node, setNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!node || !hasMore || loading || !onLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onLoadMore();
      },
      { rootMargin: "200px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, hasMore, loading, onLoadMore, rows.length]);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-5 py-3.5 font-semibold ${c.className || ""}`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.length === 0 && !loading ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-14 text-center text-stone-500">
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const expanded = renderExpanded?.(row);
                return (
                  <Fragment key={rowKey(row)}>
                    <tr className="hover:bg-[#F8F5F0]/30 transition">
                      {columns.map((c) => (
                        <td key={c.key} className={`px-5 py-3.5 align-middle ${c.className || ""}`}>
                          {c.render(row)}
                        </td>
                      ))}
                    </tr>
                    {expanded && (
                      <tr className="bg-[#F8F5F0]/30">
                        <td colSpan={columns.length} className="px-5 py-4">
                          {expanded}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {(hasMore || loading) && (
        <div ref={setNode} className="flex justify-center py-5">
          <div className="w-6 h-6 rounded-full border-2 border-[#E5E5E5] border-t-[#111111] animate-spin" />
        </div>
      )}
    </div>
  );
}

export function TableSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full max-w-md">
      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white border border-stone-200 focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#E8DED2]"
      />
    </div>
  );
}
