'use client';

import React from 'react';
import Link from 'next/link';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/providers/Providers';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateCartQuantity,
    cartTotalCAD,
    cartCount,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Slide-over Drawer */}
      <aside
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#E5E7EB]"
        aria-label="Shopping Cart Drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] bg-[#111111] text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#FFC400]" />
            <h2 className="text-base font-extrabold text-white">
              Your Cart ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-1.5 rounded-md text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="h-10 w-10 text-[#9CA3AF] mx-auto mb-3" />
              <p className="text-sm font-bold text-[#111111]">Your cart is empty</p>
              <p className="text-xs text-[#666666] mt-1">
                Add tyres from our catalogue to get started.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="btn-primary px-5 py-2.5 text-xs mt-5"
              >
                Browse Tyres
              </Link>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="flex gap-3 p-3 bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg"
              >
                <img
                  src={product.images?.[0] || '/images/hero-bg.jpg'}
                  alt={product.name}
                  className="h-16 w-16 object-contain bg-white rounded border border-[#E5E7EB] p-1 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={closeCart}
                    className="text-sm font-bold text-[#111111] hover:underline line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs font-mono text-[#666666]">{product.size.formatted}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#111111]">
                      ${(product.priceCAD * quantity).toFixed(2)} CAD
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={quantity}
                        onChange={(e) => updateCartQuantity(product._id, Number(e.target.value))}
                        className="input-field py-1 px-2 text-xs w-16"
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
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5E7EB] p-5 bg-white space-y-3">
            <div className="flex items-center justify-between text-base font-extrabold text-[#111111]">
              <span>Subtotal</span>
              <span>${cartTotalCAD.toFixed(2)} CAD</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeCart}
                className="text-center py-2.5 text-xs font-bold border border-[#E5E7EB] rounded-md hover:border-[#111111]"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-primary py-2.5 text-xs font-extrabold"
              >
                Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
