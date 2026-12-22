import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
}

export function Breadcrumb({
  items,
  className = "",
  showHomeIcon = true,
}: BreadcrumbProps) {
  // Always ensure Home is the first item
  const allItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    ...items.filter((item) => item.label.toLowerCase() !== "home"),
  ];

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center text-xs text-[#666666] overflow-x-auto no-scrollbar py-1 ${className}`}
    >
      <ol
        className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
        itemScope
        itemType="https://schema.org/BreadcrumbList"
      >
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1;
          const isHome = index === 0;

          return (
            <li
              key={index}
              className="inline-flex items-center gap-1.5 sm:gap-2"
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
            >
              {isLast || !item.href ? (
                <span
                  className="font-medium text-[#111111] max-w-[180px] sm:max-w-xs truncate"
                  aria-current="page"
                  itemProp="name"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 hover:text-[#292929] transition-colors"
                  itemProp="item"
                >
                  {isHome && showHomeIcon && (
                    <Home className="w-3.5 h-3.5 text-[#111111] -mt-0.5 transition-colors" />
                  )}
                  <span itemProp="name">{item.label}</span>
                </Link>
              )}
              <meta itemProp="position" content={String(index + 1)} />

              {!isLast && (
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#E5E5E5] shrink-0 select-none"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
