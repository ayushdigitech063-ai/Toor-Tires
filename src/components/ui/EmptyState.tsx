import React from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-[#F5F6F8] rounded-xl border border-[#E5E7EB]">
      <div className="h-12 w-12 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center mb-4">
        <PackageOpen className="h-6 w-6 text-[#666666]" />
      </div>
      <h3 className="text-lg font-bold text-[#111111]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#666666] max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
