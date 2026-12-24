'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, Phone, Plus, Save, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

export interface DynamicCity {
  city: string;
  province: string;
  phone: string;
  exactAddress?: string;
  note: string;
  href: string;
}

export function CitiesManager({ token }: { token: string }) {
  const [cities, setCities] = useState<DynamicCity[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newCity, setNewCity] = useState({ city: '', province: 'Ontario', phone: '', exactAddress: '', note: '' });

  useEffect(() => {
    apiRequest<{ success: boolean; data?: { locations?: DynamicCity[] } }>(API_ENDPOINTS.HOME_CONFIG)
      .then((res) => {
        setCities(Array.isArray(res?.data?.locations) ? res.data.locations : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const persistCities = async (updated: DynamicCity[]) => {
    setSaving(true);
    try {
      await apiRequest(API_ENDPOINTS.HOME_CONFIG, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ locations: updated }),
      });
      setCities(updated);
      toast.success('Cities saved & synced with frontend!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save cities');
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.city.trim() || !newCity.phone.trim()) {
      toast.error('City name and phone number are required');
      return;
    }
    const slug = newCity.city.toLowerCase().trim().replace(/\s+/g, '-');
    const updated = [
      ...cities,
      {
        city: newCity.city.trim(),
        province: newCity.province.trim() || 'Canada',
        phone: newCity.phone.trim(),
        exactAddress: newCity.exactAddress.trim(),
        note: newCity.note.trim() || 'Local delivery & fitment support',
        href: `/city/${slug}`,
      },
    ];
    await persistCities(updated);
    setNewCity({ city: '', province: 'Ontario', phone: '', exactAddress: '', note: '' });
    setModalOpen(false);
  };

  const handleRemove = async (index: number) => {
    const updated = cities.filter((_, i) => i !== index);
    await persistCities(updated);
  };

  if (loading) {
    return <p className="text-sm text-[#666666]">Loading cities...</p>;
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#111111]">Service Cities &amp; Phone Numbers</h2>
          <p className="text-xs text-[#666666]">
            Cities added or removed here automatically sync to the Navbar, City Modal, and /cities page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add City
          </button>
          <button
            type="button"
            onClick={() => persistCities(cities)}
            disabled={saving}
            className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Cities List */}
      {cities.length === 0 ? (
        <p className="text-sm text-[#666666] text-center py-8 bg-[#F5F6F8] rounded-xl">
          No cities added yet. Click &ldquo;+ Add City&rdquo; to add your first city.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cities.map((c, idx) => (
            <div
              key={`${c.city}-${idx}`}
              className="p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-sm text-[#111111]">
                  <MapPin className="h-4 w-4 text-[#FFC400]" />
                  <span>{c.city}</span>
                  <span className="text-[11px] font-semibold text-[#666666]">({c.province})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label={`Delete ${c.city}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative flex items-center">
                  <Phone className="h-3.5 w-3.5 text-[#FFC400] mr-1.5 shrink-0" />
                  <input
                    type="text"
                    value={c.phone}
                    onChange={(e) => {
                      const next = [...cities];
                      next[idx].phone = e.target.value;
                      setCities(next);
                    }}
                    className="input-field text-xs py-1.5"
                    placeholder="Phone number"
                  />
                </div>
                <input
                  type="text"
                  value={c.note}
                  onChange={(e) => {
                    const next = [...cities];
                    next[idx].note = e.target.value;
                    setCities(next);
                  }}
                  className="input-field text-xs py-1.5"
                  placeholder="Short note"
                />
              </div>
              <input
                type="text"
                value={c.exactAddress || ''}
                onChange={(e) => {
                  const next = [...cities];
                  next[idx].exactAddress = e.target.value;
                  setCities(next);
                }}
                className="input-field text-xs py-1.5"
                placeholder="Exact Showroom Address / Lat,Lng (for Red Map Pin)"
              />
            </div>
          ))}
        </div>
      )}

      {/* Add City Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl border border-[#E5E7EB] w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#111111]">Add New City</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-[#F5F6F8] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input
                type="text"
                value={newCity.city}
                onChange={(e) => setNewCity({ ...newCity, city: e.target.value })}
                placeholder="City Name *"
                className="input-field text-xs"
                required
              />
              <input
                type="text"
                value={newCity.province}
                onChange={(e) => setNewCity({ ...newCity, province: e.target.value })}
                placeholder="Province"
                className="input-field text-xs"
              />
              <input
                type="text"
                value={newCity.phone}
                onChange={(e) => setNewCity({ ...newCity, phone: e.target.value })}
                placeholder="Phone Number *"
                className="input-field text-xs"
                required
              />
              <input
                type="text"
                value={newCity.exactAddress}
                onChange={(e) => setNewCity({ ...newCity, exactAddress: e.target.value })}
                placeholder="Exact Showroom Address / Lat,Lng (for Red Pin)"
                className="input-field text-xs"
              />
              <input
                type="text"
                value={newCity.note}
                onChange={(e) => setNewCity({ ...newCity, note: e.target.value })}
                placeholder="Short Note"
                className="input-field text-xs"
              />
              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full py-2.5 text-sm font-extrabold cursor-pointer mt-2"
              >
                {saving ? 'Saving...' : 'Save City'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
