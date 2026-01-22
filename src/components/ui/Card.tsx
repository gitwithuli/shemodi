'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'elevated' | 'outlined';
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const variantStyles = {
  default: 'bg-white border-2 border-[var(--stone)]',
  elevated: 'bg-white shadow-[var(--shadow-md)] border border-[var(--stone)]/50',
  outlined: 'bg-transparent border-2 border-[var(--stone)]',
};

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      interactive = false,
      padding = 'md',
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        whileHover={interactive ? { y: -2 } : undefined}
        whileTap={interactive ? { scale: 0.995 } : undefined}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'rounded-xl paper-texture overflow-hidden',
          variantStyles[variant],
          paddingStyles[padding],
          interactive && [
            'cursor-pointer',
            'transition-shadow duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]',
            'hover:shadow-[var(--shadow-lg)] hover:border-[var(--mist)]',
          ],
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

// Card subcomponents for structured layouts
export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('pb-3 border-b border-[var(--stone)]', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('py-3', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('pt-3 border-t border-[var(--stone)]', className)}
      {...props}
    >
      {children}
    </div>
  );
}
