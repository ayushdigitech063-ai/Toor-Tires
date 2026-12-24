'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Mail, MapPin, Phone, Plus, Trash2, Upload, UserPlus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

export interface SubAdmin {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  address?: string;
  city: string;
  province?: string;
  postalCode?: string;
  gstNumber?: string;
  imageUrl?: string;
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

export function AdminsManager({ token = '' }: { token?: string }) {
  const [admins, setAdmins] = useState<SubAdmin[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadingField, setUploadingField] = useState<'image' | 'doc' | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    address: '',
    city: '',
    province: 'Ontario',
    postalCode: '',
    gstNumber: '',
    imageUrl: '',
    documentUrl: '',
  });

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

  const handleUpload = async (file: File, field: 'image' | 'doc') => {
    setUploadingField(field);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ success: boolean; url: string }>(API_ENDPOINTS.UPLOAD, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ image: reader.result }),
        });
        if (res.url) {
          setForm((prev) => ({
            ...prev,
            [field === 'image' ? 'imageUrl' : 'documentUrl']: res.url,
          }));
          toast.success(`${field === 'image' ? 'Image' : 'Document'} uploaded to Cloudinary!`);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploadingField(null);
      }
    };
    reader.readAsDataURL(file);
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
        companyName: form.companyName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province.trim(),
        postalCode: form.postalCode.trim(),
        gstNumber: form.gstNumber.trim(),
        imageUrl: form.imageUrl.trim(),
        documentUrl: form.documentUrl.trim(),
      },
    ];
    saveAdmins(next);
    setForm({
      name: '',
      email: '',
      phone: '',
      companyName: '',
      address: '',
      city: '',
      province: 'Ontario',
      postalCode: '',
      gstNumber: '',
      imageUrl: '',
      documentUrl: '',
    });
    setModalOpen(false);
    toast.success('Admin added! Now available in Lead forwarding dropdown.');
  };

  const handleRemove = (id: string) => {
    saveAdmins(admins.filter((a) => a.id !== id));
    toast.success('Admin removed');
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#FFC400]" />
            Manage Admins
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Admins added here appear in the &ldquo;Send to Admin&rdquo; dropdown inside Leads &amp; Enquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Admin
        </button>
      </div>

      {/* Admin List */}
      {admins.length === 0 ? (
        <p className="text-sm text-[#666666] text-center py-8 bg-[#F5F6F8] rounded-xl">
          No admins added yet. Click &ldquo;+ Add Admin&rdquo; to add one.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {admins.map((adm) => (
            <div
              key={adm.id}
              className="p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                {adm.imageUrl ? (
                  <img
                    src={adm.imageUrl}
                    alt={adm.name}
                    className="h-11 w-11 rounded-full object-cover border border-[#E5E7EB] shrink-0"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-[#111111] text-[#FFC400] font-bold text-sm flex items-center justify-center shrink-0">
                    {adm.name.charAt(0).toUpperCase()}
                  </div>
                )}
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

      {/* Add Admin Modal */}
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
              <h3 className="text-base font-extrabold text-[#111111]">Add New Admin</h3>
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
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Business / Company Name (Canada)"
                className="input-field text-xs"
              />
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street Address"
                className="input-field text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                  className="input-field text-xs"
                />
                <select
                  value={form.province}
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  className="input-field text-xs"
                >
                  <option value="Ontario">Ontario (ON)</option>
                  <option value="British Columbia">British Columbia (BC)</option>
                  <option value="Alberta">Alberta (AB)</option>
                  <option value="Quebec">Quebec (QC)</option>
                  <option value="Manitoba">Manitoba (MB)</option>
                  <option value="Saskatchewan">Saskatchewan (SK)</option>
                  <option value="Nova Scotia">Nova Scotia (NS)</option>
                  <option value="New Brunswick">New Brunswick (NB)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="Postal Code (e.g. M5V 2T6)"
                  className="input-field text-xs"
                />
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                  placeholder="GST / HST Number"
                  className="input-field text-xs"
                />
              </div>

              {/* Profile Image Upload */}
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="Profile Image URL or upload..."
                  className="input-field text-xs flex-1"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingField === 'image' ? '...' : 'Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, 'image');
                    }}
                  />
                </label>
              </div>

              {/* Document Upload */}
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={form.documentUrl}
                  onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
                  placeholder="Document URL (ID / Agreement) or upload..."
                  className="input-field text-xs flex-1"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#111111] text-[#FFC400] text-xs font-bold hover:bg-[#262626] cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingField === 'doc' ? '...' : 'Doc'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, 'doc');
                    }}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="btn-primary w-full py-2.5 text-sm font-extrabold cursor-pointer mt-2"
              >
                Save Admin
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
