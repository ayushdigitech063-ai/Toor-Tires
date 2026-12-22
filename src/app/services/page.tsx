'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Wrench, ArrowRight } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { ServiceItem } from '@/lib/api/types';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ServicesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: () => apiRequest<{ success: boolean; data: ServiceItem[] }>(API_ENDPOINTS.SERVICES),
  });

  const services = data?.data || [];

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Tyre Services' }]} />
        <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold text-[#111111]">
          Tyre &amp; Wheel Services
        </h1>
        <p className="mt-2 text-base text-[#666666] max-w-2xl">
          Professional installation, balancing, alignment, and inspection services to keep you safe on Canadian roads.
        </p>

        <div className="mt-8">
          {isLoading ? (
            <LoadingSpinner label="Loading services..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service._id}
                  href={`/services/${service.slug}`}
                  className="card-surface p-6 flex flex-col justify-between hover:border-[#FFC400]"
                >
                  <div>
                    <div className="h-11 w-11 rounded-lg bg-[#FFC400] text-[#111111] flex items-center justify-center mb-4">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-extrabold text-[#111111]">{service.name}</h2>
                    <p className="mt-2 text-sm text-[#666666]">{service.shortDescription}</p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#111111]">
                    View Service &amp; Book <ArrowRight className="h-4 w-4 text-[#FFC400]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
