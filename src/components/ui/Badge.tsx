'use client';

import { cn } from '@/lib/utils';
import {
  SparklesIcon,
  CheckBadgeIcon,
  FireIcon,
  ClockIcon,
} from '@heroicons/react/20/solid';

type BadgeVariant = 'default' | 'promoted' | 'verified' | 'hot' | 'new' | 'sold';

interface BadgeProps {
  variant?: BadgeVariant;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md';
}

const variantConfig: Record<
  BadgeVariant,
  { bg: string; text: string; icon?: React.ReactNode }
> = {
  default: {
    bg: 'bg-[var(--stone)]',
    text: 'text-[var(--mist)]',
  },
  promoted: {
    bg: 'bg-gradient-to-r from-[var(--terracotta)] to-[var(--terracotta-light)]',
    text: 'text-white',
    icon: <SparklesIcon className="w-3.5 h-3.5" />,
  },
  verified: {
    bg: 'bg-[var(--success)]/10',
    text: 'text-[var(--success)]',
    icon: <CheckBadgeIcon className="w-3.5 h-3.5" />,
  },
  hot: {
    bg: 'bg-gradient-to-r from-orange-500 to-red-500',
    text: 'text-white',
    icon: <FireIcon className="w-3.5 h-3.5" />,
  },
  new: {
    bg: 'bg-[var(--ink)]',
    text: 'text-white',
    icon: <ClockIcon className="w-3.5 h-3.5" />,
  },
  sold: {
    bg: 'bg-[var(--charcoal)]',
    text: 'text-white',
  },
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  variant = 'default',
  children,
  icon,
  className,
  size = 'sm',
}: BadgeProps) {
  const config = variantConfig[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-full',
        'whitespace-nowrap',
        config.bg,
        config.text,
        sizeStyles[size],
        className
      )}
    >
      {icon || config.icon}
      {children}
    </span>
  );
}

// Pre-composed badges for common use cases
export function PromotedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="promoted" className={className}>
      გამორჩეული
    </Badge>
  );
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="verified" className={className}>
      დადასტურებული
    </Badge>
  );
}

export function NewBadge({ className }: { className?: string }) {
  return (
    <Badge variant="new" className={className}>
      ახალი
    </Badge>
  );
}

export function SoldBadge({ className }: { className?: string }) {
  return (
    <Badge variant="sold" className={className}>
      გაყიდული
    </Badge>
  );
}
