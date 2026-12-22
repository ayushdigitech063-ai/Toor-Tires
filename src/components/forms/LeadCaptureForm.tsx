'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse, LeadRecord } from '@/lib/api/types';
import { Button } from '@/components/ui/Button';

const CANADIAN_CITIES = [
  'Toronto',
  'Brampton',
  'Mississauga',
  'Surrey',
  'Other',
];

const CANADIAN_PROVINCES = [
  'Alberta',
  'British Columbia',
  'Manitoba',
  'New Brunswick',
  'Newfoundland and Labrador',
  'Northwest Territories',
  'Nova Scotia',
  'Nunavut',
  'Ontario',
  'Prince Edward Island',
  'Quebec',
  'Saskatchewan',
  'Yukon',
];

const leadSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z
    .string()
    .min(10, 'Please enter a valid Canadian phone number')
    .regex(/^[0-9+\-\s()]{10,20}$/, 'Invalid phone number format'),
  city: z.string().min(2, 'Please select your city'),
  province: z.string().min(2, 'Please select your province'),
  postalCode: z
    .string()
    .regex(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, 'Enter a valid Canadian postal code (e.g. M5V 2T6)'),
  vehicleYear: z.string().optional(),
  vehicleMake: z.string().optional(),
  vehicleModel: z.string().optional(),
  tireSize: z.string().optional(),
  interestedIn: z.string().optional(),
  message: z.string().max(1000, 'Message is too long').optional(),
  consent: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the privacy notice to submit',
  }),
});

type LeadFormValues = z.infer<typeof leadSchema>;

interface LeadCaptureFormProps {
  source: 'hero' | 'contact' | 'product' | 'tire-finder' | 'service-booking';
  defaultInterestedIn?: string;
  compact?: boolean;
}

export function LeadCaptureForm({
  source,
  defaultInterestedIn = '',
  compact = false,
}: LeadCaptureFormProps) {
  const [submitState, setSubmitState] = useState<{
    status: 'idle' | 'success' | 'error';
    message?: string;
    leadId?: string;
  }>({ status: 'idle' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      city: 'Toronto',
      province: 'Ontario',
      interestedIn: defaultInterestedIn,
      consent: false,
    },
  });

  const onSubmit = async (data: LeadFormValues) => {
    setSubmitState({ status: 'idle' });
    try {
      const res = await apiRequest<ApiResponse<LeadRecord>>(API_ENDPOINTS.LEADS, {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          source,
        }),
      });
      setSubmitState({
        status: 'success',
        message: 'Thank you! Your enquiry has been received by our Canadian tyre specialists.',
        leadId: res.data?.leadId,
      });
      toast.success('Enquiry submitted successfully!');
      reset({ city: 'Toronto', province: 'Ontario', interestedIn: defaultInterestedIn, consent: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit enquiry. Please try again.';
      toast.error(msg);
      setSubmitState({
        status: 'error',
        message: msg,
      });
    }
  };

  if (submitState.status === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
        <CheckCircle2 className="h-10 w-10 text-green-600 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-[#111111]">Enquiry Submitted</h3>
        <p className="mt-1 text-sm text-[#666666]">{submitState.message}</p>
        {submitState.leadId && (
          <p className="mt-2 text-xs font-mono font-semibold text-[#111111]">
            Reference ID: {submitState.leadId}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setSubmitState({ status: 'idle' })}
        >
          Submit Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {submitState.status === 'error' && (
        <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{submitState.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="John Doe"
            className="input-field"
            {...register('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            placeholder="john@example.ca"
            className="input-field"
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            Phone Number *
          </label>
          <input
            type="tel"
            placeholder="(416) 555-0199"
            className="input-field"
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            City / Area *
          </label>
          <select className="input-field" {...register('city')}>
            {CANADIAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            Province *
          </label>
          <select className="input-field" {...register('province')}>
            {CANADIAN_PROVINCES.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
          {errors.province && (
            <p className="mt-1 text-xs text-red-600">{errors.province.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
            Postal Code *
          </label>
          <input
            type="text"
            placeholder="M5V 2T6"
            className="input-field uppercase"
            {...register('postalCode')}
          />
          {errors.postalCode && (
            <p className="mt-1 text-xs text-red-600">{errors.postalCode.message}</p>
          )}
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">
              Vehicle Year
            </label>
            <input
              type="text"
              placeholder="2023"
              className="input-field"
              {...register('vehicleYear')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">
              Vehicle Make
            </label>
            <input
              type="text"
              placeholder="Toyota"
              className="input-field"
              {...register('vehicleMake')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">
              Vehicle Model
            </label>
            <input
              type="text"
              placeholder="RAV4"
              className="input-field"
              {...register('vehicleModel')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">
              Tyre Size
            </label>
            <input
              type="text"
              placeholder="225/65R17"
              className="input-field"
              {...register('tireSize')}
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#666666] mb-1">
          Interested Product / Service
        </label>
        <input
          type="text"
          placeholder="e.g. Winter Tyres, Wheel Alignment"
          className="input-field"
          {...register('interestedIn')}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#666666] mb-1">
          Message
        </label>
        <textarea
          rows={compact ? 2 : 3}
          placeholder="Tell us about your vehicle or tyre requirements..."
          className="input-field resize-none"
          {...register('message')}
        />
      </div>

      <div className="flex items-start gap-2.5">
        <input
          id={`consent-${source}`}
          type="checkbox"
          className="mt-1 h-4 w-4 rounded border-[#E5E7EB] accent-[#FFC400]"
          {...register('consent')}
        />
        <label htmlFor={`consent-${source}`} className="text-xs text-[#666666] leading-relaxed">
          I agree to receive a response regarding my tyre enquiry and acknowledge the{' '}
          <a href="/privacy-policy" className="underline text-[#111111] font-medium">
            Privacy Policy
          </a>
          .
        </label>
      </div>
      {errors.consent && (
        <p className="text-xs text-red-600">{errors.consent.message}</p>
      )}

      <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
        Submit Enquiry
      </Button>
    </form>
  );
}
