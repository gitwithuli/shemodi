'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--cream)] px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto rounded-full bg-[var(--error)]/10 flex items-center justify-center mb-6">
          <svg
            className="w-10 h-10 text-[var(--error)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[var(--ink)] mb-2">
          რაღაც შეცდომა მოხდა
        </h1>
        <p className="text-[var(--mist)] mb-6">
          ბოდიშს გიხდით, მოხდა მოულოდნელი შეცდომა. გთხოვთ, სცადოთ თავიდან.
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => reset()}>
            თავიდან ცდა
          </Button>
          <Button variant="secondary" onClick={() => window.location.href = '/'}>
            მთავარზე დაბრუნება
          </Button>
        </div>
      </div>
    </div>
  );
}
