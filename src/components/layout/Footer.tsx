import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Mail, Clock, ShieldCheck } from 'lucide-react';

export function Footer() {
  const year = 2026;

  return (
    <footer className="bg-[#080808] text-white border-t border-neutral-800">
      <div className="container-app py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block" aria-label="TOOR TIRE Home">
              <Image
                src="/logos/toor-tire-logo.png"
                alt="TOOR TIRE"
                width={180}
                height={32}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              Premium quality tyres for every season, every vehicle, and every journey across Canada.
              Built for Canadian winters, highways, and city roads.
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-300 pt-1">
              <ShieldCheck className="h-4 w-4 text-[#FFC400] shrink-0" />
              <span>Canadian E-Commerce &amp; Tyre Specialists</span>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Shop Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/shop" className="hover:text-[#FFC400] transition-colors">
                  Shop All Tyres
                </Link>
              </li>
              <li>
                <Link href="/winter-tyres" className="hover:text-[#FFC400] transition-colors">
                  Winter Tyres
                </Link>
              </li>
              <li>
                <Link href="/all-weather-tyres" className="hover:text-[#FFC400] transition-colors">
                  All-Weather Tyres
                </Link>
              </li>
              <li>
                <Link href="/all-season-tyres" className="hover:text-[#FFC400] transition-colors">
                  All-Season Tyres
                </Link>
              </li>
              <li>
                <Link href="/truck-suv-tyres" className="hover:text-[#FFC400] transition-colors">
                  Truck &amp; SUV Tyres
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-[#FFC400] transition-colors">
                  Popular Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Services & Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Services &amp; Info
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/services" className="hover:text-[#FFC400] transition-colors">
                  Tyre Services
                </Link>
              </li>
              <li>
                <Link href="/services/tyre-installation" className="hover:text-[#FFC400] transition-colors">
                  Tyre Installation
                </Link>
              </li>
              <li>
                <Link href="/services/wheel-alignment" className="hover:text-[#FFC400] transition-colors">
                  Wheel Alignment
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FFC400] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#FFC400] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFC400] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Customer Support
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#FFC400] shrink-0 mt-0.5" />
                <span>Serving Customers Across Canada</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#FFC400] shrink-0 mt-0.5" />
                <Link href="/contact" className="hover:text-[#FFC400] transition-colors">
                  Send an Enquiry
                </Link>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#FFC400] shrink-0 mt-0.5" />
                <span>Mon–Sat: Support Available</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-neutral-800 bg-[#050505]">
        <div className="container-app py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {year} TOOR TIRE Canada. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#FFC400] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-conditions" className="hover:text-[#FFC400] transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/shipping-policy" className="hover:text-[#FFC400] transition-colors">
              Shipping Policy
            </Link>
            <Link href="/return-policy" className="hover:text-[#FFC400] transition-colors">
              Return Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
