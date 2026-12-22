import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-[#666666]">
      <Loader2 className="h-8 w-8 animate-spin text-[#FFC400]" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}
