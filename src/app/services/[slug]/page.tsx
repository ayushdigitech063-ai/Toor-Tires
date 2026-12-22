'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LeadCaptureForm } from '@/components/forms/LeadCaptureForm';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function ServiceDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const serviceName = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb
          items={[
            { label: 'Tyre Services', href: '/services' },
            { label: serviceName },
          ]}
        />
        <div className="mt-6 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111]">{serviceName}</h1>
          <p className="mt-3 text-base text-[#666666]">
            Book your {serviceName.toLowerCase()} appointment with TOOR TIRE. Fill out the form
            below and our service team will confirm your preferred time.
          </p>
        </div>

        <div className="mt-8 bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 sm:p-8 max-w-3xl">
          <LeadCaptureForm source="service-booking" defaultInterestedIn={serviceName} />
        </div>
      </Container>
    </div>
  );
}

export default function ServiceDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading service..." />}>
      <ServiceDetailContent />
    </Suspense>
  );
}
