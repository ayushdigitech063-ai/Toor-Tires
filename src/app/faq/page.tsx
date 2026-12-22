import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers to common questions about buying tyres, winter fitment, and shipping in Canada.',
};

const FAQS = [
  {
    q: 'How do I find the right tyre size for my vehicle?',
    a: 'You can use our Vehicle Tyre Finder on the homepage by entering your Year, Make, and Model, or check the sidewall of your current tyres (e.g., 225/65R17).',
  },
  {
    q: 'What is the difference between Winter Tyres and All-Weather Tyres?',
    a: 'Winter tyres are specifically formulated for sub-zero temperatures, deep snow, and ice. All-weather tyres carry the 3PMSF severe snow symbol and can be driven year-round.',
  },
  {
    q: 'Do you ship across Canada?',
    a: 'Yes, we ship to addresses across Canadian provinces. Shipping timelines depend on your postal code and tyre availability.',
  },
  {
    q: 'Are prices listed in Canadian Dollars (CAD)?',
    a: 'Yes, all prices on TOOR TIRE Canada are displayed in Canadian Dollars (CAD).',
  },
];

export default function FaqPage() {
  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'FAQ' }]} />
        <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold text-[#111111]">
          Frequently Asked Questions
        </h1>
        <div className="mt-8 space-y-4 max-w-3xl">
          {FAQS.map((item) => (
            <div key={item.q} className="p-6 bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl">
              <h2 className="text-base font-extrabold text-[#111111]">{item.q}</h2>
              <p className="mt-2 text-sm text-[#666666] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
