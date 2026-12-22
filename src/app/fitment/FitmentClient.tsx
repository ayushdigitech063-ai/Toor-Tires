'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export function FitmentClient() {
  const searchParams = useSearchParams();
  const year = searchParams.get('year') || '';
  const make = searchParams.get('make') || '';
  const model = searchParams.get('model') || '';
  const vehicleLabel = [year, make, model].filter(Boolean).join(' ');

  return (
    <ProductCatalogView
      title={vehicleLabel ? `Tyres for ${vehicleLabel}` : 'Vehicle Fitment Results'}
      description="Showing tyres matched to your vehicle in our database."
      breadcrumbLabel="Vehicle Fitment"
      vehicleYear={year}
      vehicleMake={make}
      vehicleModel={model}
    />
  );
}
