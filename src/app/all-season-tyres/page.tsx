import React from 'react';
import type { Metadata } from 'next';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export const metadata: Metadata = {
  title: 'All-Season Tyres Canada',
  description: 'Quiet, fuel-efficient all-season touring tyres for spring, summer, and fall driving.',
};

export default function AllSeasonTyresPage() {
  return (
    <ProductCatalogView
      title="All-Season Tyres"
      description="Dependable wet and dry traction with a comfortable, quiet highway ride."
      breadcrumbLabel="All-Season Tyres"
      initialSeason="all-season"
    />
  );
}
