import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ShopClient } from './ShopClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const metadata: Metadata = {
  title: 'Shop All Tyres',
  description: 'Browse our complete selection of winter, all-weather, all-season, and truck & SUV tyres in Canada.',
};

export default function ShopPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading shop..." />}>
      <ShopClient />
    </Suspense>
  );
}
