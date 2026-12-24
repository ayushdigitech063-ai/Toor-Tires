'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Mail, MapPin, Phone, Plus, Trash2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export interface SubAdmin {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  documentUrl: string;
}

export const SUB_ADMINS_STORAGE_KEY = 'toor_sub_admins';

export function loadSubAdmins(): SubAdmin[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SUB_ADMINS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function AdminsManager() {
  const [admins, setAdmins] = useState<SubAdmin[]>([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', documentUrl: '' });

  useEffect(() => {
    setAdmins(loadSubAdmins());
  }, []);

  const saveAdmins = (next: SubAdmin[]) => {
    setAdmins(next);
    try {
      localStorage.setItem(SUB_ADMINS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    const next: SubAdmin[] = [
      ...admins,
      {
        id: `adm-${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        documentUrl: form.documentUrl.trim(),
      },
    ];
    saveAdmins(next);
    setForm({ name: '', email: '', phone: '', city: '', documentUrl: '' });
    toast.success('Admin added! Now available in Lead forwarding dropdown.');
  };

  const handleRemove = (id: string) => {
    saveAdmins(admins.filter((a) => a.id !== id));
    toast.success('Admin removed');
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-6">
      <div>
        <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-[#FFC400]" />
          Manage Admins
        </h2>
        <p className="text-xs text-[#666666] mt-0.5">
          Admins added here appear in the &ldquo;Send to Admin&rdquo; dropdown inside Leads &amp; Enquiries.
        </p>
      </div>

      {/* Add Admin Form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB]"
      >
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Admin Full Name *"
          className="input-field text-xs"
        />
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="Admin Email *"
          className="input-field text-xs"
        />
        <input
          type="tel"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="Phone Number"
          className="input-field text-xs"
        />
        <input
          type="text"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          placeholder="City / Branch"
          className="input-field text-xs"
        />
        <input
          type="text"
          value={form.documentUrl}
          onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
          placeholder="Document URL (ID / Agreement)"
          className="input-field text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Admin
        </button>
      </form>

      {/* Admin List */}
      {admins.length === 0 ? (
        <p className="text-sm text-[#666666] text-center py-8 bg-[#F5F6F8] rounded-xl">
          No admins added yet. Add your first admin above.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {admins.map((adm) => (
            <div
              key={adm.id}
              className="p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] flex items-start justify-between gap-3"
            >
              <div className="space-y-1 text-xs min-w-0">
                <p className="font-bold text-sm text-[#111111]">{adm.name}</p>
                <p className="flex items-center gap-1.5 text-[#666666]">
                  <Mail className="h-3.5 w-3.5 text-[#FFC400]" />
                  <span className="truncate">{adm.email}</span>
                </p>
                {adm.phone && (
                  <p className="flex items-center gap-1.5 text-[#666666]">
                    <Phone className="h-3.5 w-3.5 text-[#FFC400]" />
                    <span>{adm.phone}</span>
                  </p>
                )}
                {adm.city && (
                  <p className="flex items-center gap-1.5 text-[#666666]">
                    <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
                    <span>{adm.city}</span>
                  </p>
                )}
                {adm.documentUrl && (
                  <a
                    href={adm.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#111111] font-semibold underline hover:text-[#FFC400]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Document
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRemove(adm.id)}
                className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                aria-label={`Remove ${adm.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
