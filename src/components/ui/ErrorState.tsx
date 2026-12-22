import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while connecting to the server. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-red-50/50 rounded-xl border border-red-200">
      <AlertCircle className="h-8 w-8 text-red-600 mb-3" />
      <h3 className="text-base font-bold text-[#111111]">{title}</h3>
      <p className="mt-1 text-sm text-[#666666] max-w-md">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          Try Again
        </Button>
      )}
    </div>
  );
}
