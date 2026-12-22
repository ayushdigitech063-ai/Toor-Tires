'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; token: string }>(
        API_ENDPOINTS.AUTH_LOGIN,
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      localStorage.setItem('toortire_admin_token', res.token);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 bg-[#F5F6F8] min-h-[75vh] flex items-center">
      <Container>
        <div className="max-w-md mx-auto bg-white border border-[#E5E7EB] rounded-xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-6">
            <Image
              src="/logos/toor-tire-logo.svg"
              alt="TOOR TIRE"
              width={160}
              height={30}
              className="h-8 w-auto mb-4"
            />
            <div className="h-10 w-10 rounded-full bg-[#111111] text-[#FFC400] flex items-center justify-center mb-2">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#111111]">Admin Sign In</h1>
            <p className="text-xs text-[#666666] mt-1">
              Manage leads, enquiries, and tyre inventory
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-xs">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@toortire.ca"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" isLoading={loading}>
              Sign In
            </Button>
          </form>
        </div>
      </Container>
    </div>
  );
}
