import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for using the TOOR TIRE Canada website.',
};

export default function TermsConditionsPage() {
  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Terms & Conditions' }]} />
        <div className="mt-6 max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold text-[#111111]">Terms &amp; Conditions</h1>
          <p className="text-sm text-[#666666] leading-relaxed">
            By accessing and using the TOOR TIRE Canada website, you agree to these Terms &amp;
            Conditions. All product prices are listed in Canadian Dollars (CAD) and are subject to
            availability and applicable provincial/federal taxes.
          </p>
          <p className="text-sm text-[#666666] leading-relaxed">
            Vehicle fitment results are provided as a guide; always verify your vehicle&apos;s
            placard or owner&apos;s manual before installation.
          </p>
        </div>
      </Container>
    </div>
  );
}
