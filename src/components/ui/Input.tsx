'use client';

import { forwardRef, InputHTMLAttributes, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ExclamationCircleIcon } from '@heroicons/react/20/solid';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      className,
      type = 'text',
      id,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputId = id || `input-${Math.random().toString(36).slice(2, 9)}`;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium mb-2 transition-colors duration-150',
              isFocused ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]',
              error && 'text-[var(--error)]'
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            className={cn(
              'w-full h-11 sm:h-12 px-4 rounded-xl',
              'bg-[var(--bg-elevated)] border border-[var(--border-primary)]',
              'text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'text-base',
              'transition-all duration-[var(--duration-fast)]',
              'focus:outline-none focus:border-[var(--sage)] focus:ring-2 focus:ring-[var(--sage)]/15',
              'hover:border-[var(--border-secondary)]',
              error && 'border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/15',
              leftIcon && 'pl-12',
              (rightIcon || error) && 'pr-12',
              'disabled:bg-[var(--bg-tertiary)] disabled:cursor-not-allowed disabled:opacity-60',
              className
            )}
            {...props}
          />

          {(rightIcon || error) && (
            <div
              className={cn(
                'absolute right-4 top-1/2 -translate-y-1/2',
                error ? 'text-[var(--error)]' : 'text-[var(--text-tertiary)]'
              )}
            >
              {error ? <ExclamationCircleIcon className="w-5 h-5" /> : rightIcon}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {(error || hint) && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'mt-2 text-sm',
                error ? 'text-[var(--error)]' : 'text-[var(--text-tertiary)]'
              )}
            >
              {error || hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = 'Input';
