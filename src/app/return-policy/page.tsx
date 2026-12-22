import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export const metadata: Metadata = {
  title: 'Return Policy',
  description: 'Return and exchange policy for TOOR TIRE Canada.',
};

export default function ReturnPolicyPage() {
  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Return Policy' }]} />
        <div className="mt-6 max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold text-[#111111]">Return Policy</h1>
          <p className="text-sm text-[#666666] leading-relaxed">
            Unmounted, unused tyres in original condition may be eligible for return or exchange
            subject to inspection. Please contact our support team with your order reference before
            returning any items.
          </p>
        </div>
      </Container>
    </div>
  );
}
