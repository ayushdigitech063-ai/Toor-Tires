'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export function SearchClient() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';

  return (
    <ProductCatalogView
      title={q ? `Search Results for "${q}"` : 'Search Tyres'}
      description="Showing matching tyres from our Canadian inventory."
      breadcrumbLabel="Search Results"
      initialSearch={q}
    />
  );
}
