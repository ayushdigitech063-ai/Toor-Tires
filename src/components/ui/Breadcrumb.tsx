import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm text-[#666666]">
      <Link href="/" className="hover:text-[#111111] transition-colors">
        Home
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#111111] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-[#111111]">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
