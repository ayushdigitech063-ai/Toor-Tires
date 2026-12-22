'use client';

import React from 'react';
import { useStore } from '@/components/providers/Providers';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { LeadCaptureForm } from '@/components/forms/LeadCaptureForm';

export default function CheckoutPage() {
  const { cart, cartTotalCAD } = useStore();

  const summaryText = cart
    .map((item) => `${item.quantity}x ${item.product.name} (${item.product.size.formatted})`)
    .join(', ');

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb
          items={[
            { label: 'Cart', href: '/cart' },
            { label: 'Checkout' },
          ]}
        />
        <h1 className="mt-5 text-3xl font-extrabold text-[#111111]">Checkout &amp; Order Request</h1>
        <p className="mt-2 text-sm text-[#666666]">
          Complete your details below to confirm availability, shipping, and installation scheduling.
        </p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
            <LeadCaptureForm
              source="contact"
              defaultInterestedIn={summaryText || 'Tyre Order'}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#111111]">Order Summary</h2>
              {cart.length === 0 ? (
                <p className="text-sm text-[#666666]">No items in cart.</p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {cart.map(({ product, quantity }) => (
                    <li key={product._id} className="flex justify-between gap-2">
                      <span className="text-[#111111]">
                        {quantity}x {product.name}
                      </span>
                      <span className="font-bold text-[#111111]">
                        ${(product.priceCAD * quantity).toFixed(2)} CAD
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="border-t border-[#E5E7EB] pt-4 flex justify-between font-extrabold text-[#111111]">
                <span>Total</span>
                <span>${cartTotalCAD.toFixed(2)} CAD</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
