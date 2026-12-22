'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import type { Product } from '@/lib/api/types';

export interface LocalCartItem {
  product: Product;
  quantity: number;
}

interface StoreContextValue {
  cart: LocalCartItem[];
  wishlist: Product[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  cartCount: number;
  cartTotalCAD: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [cart, setCart] = useState<LocalCartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('toortire_cart');
      const savedWishlist = localStorage.getItem('toortire_wishlist');
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('toortire_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('toortire_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore storage errors
    }
  }, [wishlist, hydrated]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    toast.success(`${product.name} added to cart`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product._id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: Product) => {
    const exists = wishlist.some((p) => p._id === product._id);
    setWishlist((prev) =>
      exists ? prev.filter((p) => p._id !== product._id) : [...prev, product]
    );
    toast.success(
      exists ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`
    );
  };

  const isInWishlist = (productId: string) =>
    wishlist.some((p) => p._id === productId);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalCAD = cart.reduce(
    (sum, item) => sum + item.product.priceCAD * item.quantity,
    0
  );

  return (
    <QueryClientProvider client={queryClient}>
      <StoreContext.Provider
        value={{
          cart,
          wishlist,
          addToCart,
          removeFromCart,
          updateCartQuantity,
          clearCart,
          toggleWishlist,
          isInWishlist,
          cartCount,
          cartTotalCAD,
          isCartOpen,
          openCart: () => setIsCartOpen(true),
          closeCart: () => setIsCartOpen(false),
        }}
      >
        <Toaster position="top-right" />
        {children}
      </StoreContext.Provider>
    </QueryClientProvider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within Providers');
  }
  return ctx;
}
