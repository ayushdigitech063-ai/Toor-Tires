import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LeadCaptureForm } from '@/components/forms/LeadCaptureForm';
import { MapPin, Clock, MessageSquare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact TOOR TIRE Canada for tyre quotes, vehicle fitment help, and service bookings.',
};

export default function ContactPage() {
  return (
    <div className="bg-white pb-14">
      <div className="bg-[#111111] text-white pt-32 pb-12 sm:pt-36 mb-10 border-b border-neutral-800">
        <Container>
          <Breadcrumb items={[{ label: 'Contact Us' }]} />
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white">Contact Us</h1>
          <p className="mt-3 text-base text-gray-300 leading-relaxed max-w-2xl">
            Have a question about tyre sizing, winter availability, or installation? Send us an
            enquiry and our team will get back to you promptly.
          </p>
        </Container>
      </div>

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3 p-4 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB]">
                <MapPin className="h-5 w-5 text-[#FFC400] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#111111]">Service Area</h2>
                  <p className="text-sm text-[#666666]">Serving customers across Canada</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB]">
                <Clock className="h-5 w-5 text-[#FFC400] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#111111]">Support Hours</h2>
                  <p className="text-sm text-[#666666]">Monday – Saturday</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-[#F5F6F8] rounded-lg border border-[#E5E7EB]">
                <MessageSquare className="h-5 w-5 text-[#FFC400] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-[#111111]">Direct Enquiry</h2>
                  <p className="text-sm text-[#666666]">All enquiries are tracked with a unique reference ID.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
            <LeadCaptureForm source="contact" />
          </div>
        </div>
      </Container>
    </div>
  );
}
