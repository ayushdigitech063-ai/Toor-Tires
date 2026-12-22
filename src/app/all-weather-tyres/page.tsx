import React from 'react';
import type { Metadata } from 'next';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export const metadata: Metadata = {
  title: 'All-Weather Tyres Canada',
  description: 'Year-round all-weather tyres with severe snow certification for Canadian drivers.',
};

export default function AllWeatherTyresPage() {
  return (
    <ProductCatalogView
      title="All-Weather Tyres"
      description="True four-season performance with severe snow service certification."
      breadcrumbLabel="All-Weather Tyres"
      initialSeason="all-weather"
    />
  );
}
