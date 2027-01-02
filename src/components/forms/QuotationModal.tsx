'use client';

import React from 'react';
import { X, FileText } from 'lucide-react';
import type { Product } from '@/lib/api/types';
import { LeadCaptureForm } from './LeadCaptureForm';

interface QuotationModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuotationModal({ product, onClose }: QuotationModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Request Quotation for ${product.name}`}
        className="relative z-10 w-full max-w-xl bg-white rounded-xl shadow-2xl border border-[#E5E7EB] max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#111111] text-white rounded-t-xl">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#FFC400]" />
            <div>
              <h2 className="text-base font-extrabold text-white">Request Quotation</h2>
              <p className="text-xs text-gray-300">
                {product.name} ({product.size.formatted})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close quotation modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <LeadCaptureForm
            source="product"
            defaultInterestedIn={`${
              typeof product.brand === 'string' ? product.brand : product.brand?.name || ''
            } ${product.name} | Size: ${product.size.formatted} | SKU: ${product.sku}`.trim()}
            compact
          />
        </div>
      </div>
    </div>
  );
}
