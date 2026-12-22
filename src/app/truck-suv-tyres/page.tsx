import React from 'react';
import type { Metadata } from 'next';
import { ProductCatalogView } from '@/components/products/ProductCatalogView';

export const metadata: Metadata = {
  title: 'Truck & SUV Tyres Canada',
  description: 'Heavy-duty all-terrain and highway tyres built for pickup trucks and SUVs in Canada.',
};

export default function TruckSuvTyresPage() {
  return (
    <ProductCatalogView
      title="Truck & SUV Tyres"
      description="Built for durability, towing stability, and confident traction on and off the road."
      breadcrumbLabel="Truck & SUV Tyres"
      initialSeason="truck-suv"
    />
  );
}
