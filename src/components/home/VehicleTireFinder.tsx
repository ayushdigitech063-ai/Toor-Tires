'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Car, Ruler, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const YEARS = Array.from({ length: 20 }, (_, i) => String(2026 - i));
const MAKES = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Hyundai', 'Kia', 'Mazda', 'Subaru', 'Nissan', 'BMW', 'Mercedes-Benz', 'Audi'];
const WIDTHS = ['195', '205', '215', '225', '235', '245', '255', '265', '275', '285'];
const ASPECT_RATIOS = ['35', '40', '45', '50', '55', '60', '65', '70', '75'];
const RIM_DIAMETERS = ['15', '16', '17', '18', '19', '20', '21', '22'];

export function VehicleTireFinder() {
  const router = useRouter();
  const [mode, setMode] = useState<'vehicle' | 'size'>('vehicle');

  const [year, setYear] = useState('2024');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [trim, setTrim] = useState('');

  const [width, setWidth] = useState('225');
  const [aspectRatio, setAspectRatio] = useState('65');
  const [rimDiameter, setRimDiameter] = useState('17');

  const handleVehicleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (year) params.set('year', year);
    if (make) params.set('make', make);
    if (model) params.set('model', model);
    if (trim) params.set('trim', trim);
    router.push(`/fitment?${params.toString()}`);
  };

  const handleSizeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('width', width);
    params.set('aspectRatio', aspectRatio);
    params.set('rimDiameter', rimDiameter);
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-xl p-5 sm:p-7">
      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E7EB] pb-4 mb-5">
        <button
          type="button"
          onClick={() => setMode('vehicle')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer ${
            mode === 'vehicle'
              ? 'bg-[#FFC400] text-[#111111]'
              : 'bg-[#F5F6F8] text-[#666666] hover:text-[#111111]'
          }`}
        >
          <Car className="h-4 w-4" />
          Shop By Vehicle
        </button>
        <button
          type="button"
          onClick={() => setMode('size')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-colors cursor-pointer ${
            mode === 'size'
              ? 'bg-[#FFC400] text-[#111111]'
              : 'bg-[#F5F6F8] text-[#666666] hover:text-[#111111]'
          }`}
        >
          <Ruler className="h-4 w-4" />
          Shop By Tyre Size
        </button>
      </div>

      {mode === 'vehicle' ? (
        <form onSubmit={handleVehicleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Year
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input-field"
              aria-label="Vehicle Year"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Make
            </label>
            <select
              value={make}
              onChange={(e) => setMake(e.target.value)}
              className="input-field"
              aria-label="Vehicle Make"
            >
              <option value="">Select Make</option>
              {MAKES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Model
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. RAV4, Civic, F-150"
              className="input-field"
              aria-label="Vehicle Model"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Trim (Optional)
            </label>
            <input
              type="text"
              value={trim}
              onChange={(e) => setTrim(e.target.value)}
              placeholder="e.g. AWD, Touring"
              className="input-field"
              aria-label="Vehicle Trim"
            />
          </div>

          <div className="flex items-end">
            <Button type="submit" size="lg" className="w-full">
              <Search className="h-4 w-4" />
              Find My Tyres
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSizeSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Width
            </label>
            <select
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="input-field"
              aria-label="Tyre Width"
            >
              {WIDTHS.map((w) => (
                <option key={w} value={w}>
                  {w} mm
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Aspect Ratio
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="input-field"
              aria-label="Aspect Ratio"
            >
              {ASPECT_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">
              Rim Diameter
            </label>
            <select
              value={rimDiameter}
              onChange={(e) => setRimDiameter(e.target.value)}
              className="input-field"
              aria-label="Rim Diameter"
            >
              {RIM_DIAMETERS.map((d) => (
                <option key={d} value={d}>
                  R{d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <Button type="submit" size="lg" className="w-full">
              <Search className="h-4 w-4" />
              Find My Tyres
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
