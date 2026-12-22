import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { FitmentClient } from './FitmentClient';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const metadata: Metadata = {
  title: 'Vehicle Fitment Results',
  description: 'Verified tyre fitment results for your vehicle.',
};

export default function FitmentPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Checking vehicle fitment..." />}>
      <FitmentClient />
    </Suspense>
  );
}
