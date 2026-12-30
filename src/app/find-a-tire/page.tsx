import React, { Suspense } from 'react';
import { HankookTireFinder } from '@/components/products/HankookTireFinder';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const metadata = {
  title: 'Find a Tire',
  description: 'Find the right tyres for your vehicle by application, position, and size.',
};

export default function FindATirePage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <LoadingSpinner label="Loading tire finder..." />
        </div>
      }
    >
      <HankookTireFinder />
    </Suspense>
  );
}
