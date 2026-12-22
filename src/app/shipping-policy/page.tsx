import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description: 'Canada-wide shipping policy for TOOR TIRE.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Shipping Policy' }]} />
        <div className="mt-6 max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold text-[#111111]">Shipping Policy</h1>
          <p className="text-sm text-[#666666] leading-relaxed">
            TOOR TIRE offers shipping across Canadian provinces. Delivery timelines vary based on
            your postal code, warehouse stock, and carrier schedules.
          </p>
        </div>
      </Container>
    </div>
  );
}
