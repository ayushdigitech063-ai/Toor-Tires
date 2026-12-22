'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function BrandDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const formattedName = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <ProductCatalogView
      title={`${formattedName} Tyres`}
      description={`Browse genuine ${formattedName} tyres available for Canadian drivers.`}
      breadcrumbLabel={formattedName}
      initialBrand={slug}
    />
  );
}

export default function BrandDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading brand tyres..." />}>
      <BrandDetailContent />
    </Suspense>
  );
}
