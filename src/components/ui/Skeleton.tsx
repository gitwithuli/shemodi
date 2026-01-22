'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
}

export function Skeleton({
  className,
  variant = 'rectangular',
  width,
  height,
  animation = 'pulse',
}: SkeletonProps) {
  const variantStyles = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  const animationStyles = {
    pulse: 'animate-pulse',
    wave: 'skeleton-wave',
    none: '',
  };

  return (
    <div
      className={cn(
        'bg-[var(--stone)]',
        variantStyles[variant],
        animationStyles[animation],
        className
      )}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
}

// Pre-composed skeletons for common patterns
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border-2 border-[var(--stone)] overflow-hidden">
      {/* Image placeholder */}
      <Skeleton className="w-full aspect-[4/3]" />

      <div className="p-4 space-y-3">
        {/* Price */}
        <Skeleton width="40%" height={24} />

        {/* Title */}
        <div className="space-y-2">
          <Skeleton width="100%" height={16} variant="text" />
          <Skeleton width="70%" height={16} variant="text" />
        </div>

        {/* Location */}
        <div className="flex items-center gap-2 pt-2">
          <Skeleton width={16} height={16} variant="circular" />
          <Skeleton width="50%" height={14} variant="text" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonListingGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 ? '60%' : '100%'}
        />
      ))}
    </div>
  );
}
