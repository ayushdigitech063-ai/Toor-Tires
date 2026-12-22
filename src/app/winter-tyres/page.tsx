import React from 'react';
import type { Metadata } from 'next';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export const metadata: Metadata = {
  title: 'Winter Tyres Canada',
  description: 'Shop 3PMSF-rated winter tyres engineered for Canadian snow, ice, and sub-zero temperatures.',
};

export default function WinterTyresPage() {
  return (
    <ProductCatalogView
      title="Winter Tyres"
      description="Engineered for maximum grip on snow, slush, and ice during harsh Canadian winters."
      breadcrumbLabel="Winter Tyres"
      initialSeason="winter"
    />
  );
}
