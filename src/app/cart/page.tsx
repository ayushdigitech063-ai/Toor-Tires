'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/providers/Providers';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { EmptyState } from '@/components/ui/EmptyState';

export default function CartPage() {
  const { cart, removeFromCart, updateCartQuantity, cartTotalCAD } = useStore();

  return (
    <div className="py-10 bg-white">
      <Container>
        <Breadcrumb items={[{ label: 'Shopping Cart' }]} />
        <h1 className="mt-5 text-3xl font-extrabold text-[#111111]">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="Your cart is empty"
              description="Browse our winter, all-weather, all-season, and truck & SUV tyres."
              action={
                <Link href="/shop" className="btn-primary px-6 py-3 text-sm">
                  <ShoppingBag className="h-4 w-4" />
                  Shop Tyres
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product._id}
                  className="card-surface p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={product.images?.[0] || '/images/hero-bg.jpg'}
                      alt={product.name}
                      className="h-20 w-20 object-contain bg-[#F5F6F8] rounded-lg p-2 border border-[#E5E7EB]"
                    />
                    <div>
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-bold text-[#111111] hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#666666] font-mono mt-0.5">
                        Size: {product.size.formatted}
                      </p>
                      <p className="text-sm font-bold text-[#111111] mt-1">
                        ${product.priceCAD.toFixed(2)} CAD
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <select
                      value={quantity}
                      onChange={(e) => updateCartQuantity(product._id, Number(e.target.value))}
                      className="input-field w-20 text-sm"
                      aria-label={`Quantity for ${product.name}`}
                    >
                      {[1, 2, 3, 4, 5, 6, 8].map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-[#111111]">Order Summary</h2>
                <div className="flex items-center justify-between text-sm text-[#666666]">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#111111]">${cartTotalCAD.toFixed(2)} CAD</span>
                </div>
                <div className="border-t border-[#E5E7EB] pt-4 flex items-center justify-between text-base font-extrabold text-[#111111]">
                  <span>Estimated Total</span>
                  <span>${cartTotalCAD.toFixed(2)} CAD</span>
                </div>
                <Link href="/checkout" className="btn-primary w-full py-3 text-sm">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
