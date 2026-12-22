"use client";

import { useEffect, useState } from "react";

/**
 * Client-side infinite scroll: reveals `pageSize` more items each time the
 * sentinel element scrolls into view.
 */
export function useInfiniteScroll<T>(items: T[], pageSize = 12) {
  const [count, setCount] = useState(pageSize);
  const [node, setNode] = useState<HTMLElement | null>(null);
  const hasMore = count < items.length;

  useEffect(() => {
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setCount((c) => c + pageSize);
      },
      { rootMargin: "200px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, hasMore, count, pageSize]);

  return {
    visible: items.slice(0, count),
    hasMore,
    sentinelRef: setNode,
  };
}

export function ScrollSentinel({
  sentinelRef,
  hasMore,
}: {
  sentinelRef: (el: HTMLDivElement | null) => void;
  hasMore: boolean;
}) {
  if (!hasMore) return null;
  return (
    <div ref={sentinelRef} className="flex justify-center py-6" aria-label="Loading more">
      <div className="w-6 h-6 rounded-full border-2 border-[#E5E5E5] border-t-[#111111] animate-spin" />
    </div>
  );
}
