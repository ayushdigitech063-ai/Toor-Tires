'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export function ShopClient() {
  const searchParams = useSearchParams();
  const width = searchParams.get('width') || '';
  const aspectRatio = searchParams.get('aspectRatio') || '';
  const rimDiameter = searchParams.get('rimDiameter') || '';

  return (
    <ProductCatalogView
      title="Shop All Tyres"
      description="Explore genuine tyres for passenger cars, crossovers, SUVs, and light trucks across Canada."
      breadcrumbLabel="Shop All Tyres"
      initialWidth={width}
      initialAspectRatio={aspectRatio}
      initialRimDiameter={rimDiameter}
    />
  );
}
