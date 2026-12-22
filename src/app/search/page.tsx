import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { SearchClient } from './SearchClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const metadata: Metadata = {
  title: 'Search Tyres',
  description: 'Search TOOR TIRE inventory by tyre name, brand, or size.',
};

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Searching tyres..." />}>
      <SearchClient />
    </Suspense>
  );
}
