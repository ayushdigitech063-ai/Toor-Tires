import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'TOOR TIRE Canada Privacy Policy and customer information handling.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Privacy Policy' }]} />
        <div className="mt-6 max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold text-[#111111]">Privacy Policy</h1>
          <p className="text-sm text-[#666666] leading-relaxed">
            TOOR TIRE Canada respects your privacy. Information submitted through our enquiry,
            fitment, and newsletter forms (such as your name, email, phone number, province, postal
            code, and vehicle details) is used solely to respond to your request, verify tyre
            fitment, and provide requested updates.
          </p>
          <p className="text-sm text-[#666666] leading-relaxed">
            We do not sell your personal information to third parties. If you wish to update or
            remove your contact details, please reach out via our Contact page.
          </p>
        </div>
      </Container>
    </div>
  );
}
