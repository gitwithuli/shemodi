'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  locale: string;
  placeholder?: string;
  defaultValue?: string;
  onSearch?: () => void;
  className?: string;
}

const popularSearches = {
  ka: ['BMW', 'Mercedes', 'Toyota', 'Lexus', 'Hyundai'],
  tr: ['BMW', 'Mercedes', 'Toyota', 'Lexus', 'Hyundai'],
  az: ['BMW', 'Mercedes', 'Toyota', 'Lexus', 'Hyundai'],
  en: ['BMW', 'Mercedes', 'Toyota', 'Lexus', 'Hyundai'],
  hy: ['BMW', 'Mercedes', 'Toyota', 'Lexus', 'Hyundai'],
};

const placeholders = {
  ka: 'ძიება მარკით, მოდელით...',
  tr: 'Marka, model ara...',
  az: 'Marka, model axtar...',
  en: 'Search by make, model...',
  hy: 'Pntrel markayov, modelov...',
};

const searchButtonText = {
  ka: 'ძებნა',
  tr: 'Ara',
  az: 'Axtar',
  en: 'Search',
  hy: 'Pntrel',
};

const popularText = {
  ka: 'პოპულარული',
  tr: 'Popüler',
  az: 'Populyar',
  en: 'Popular',
  hy: 'Tanrakhan',
};

export function SearchBar({
  locale,
  placeholder,
  defaultValue = '',
  onSearch,
  className,
}: SearchBarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/${locale}/search?q=${encodeURIComponent(query.trim())}`);
      onSearch?.();
      inputRef.current?.blur();
    }
  };

  const handlePopularClick = (term: string) => {
    setQuery(term);
    router.push(`/${locale}/search?q=${encodeURIComponent(term)}`);
    onSearch?.();
  };

  const placeholderText = placeholder || placeholders[locale as keyof typeof placeholders] || placeholders.ka;
  const suggestions = popularSearches[locale as keyof typeof popularSearches] || popularSearches.ka;
  const buttonText = searchButtonText[locale as keyof typeof searchButtonText] || searchButtonText.ka;
  const popular = popularText[locale as keyof typeof popularText] || popularText.ka;

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleSubmit}>
        <div
          className={cn(
            'relative flex items-center',
            'bg-[var(--bg-elevated)] rounded-2xl border',
            'transition-all duration-200',
            isFocused
              ? 'border-[var(--sage)] shadow-[0_0_0_4px_rgba(74,124,89,0.1)] dark:shadow-[0_0_0_4px_rgba(93,154,109,0.15)]'
              : 'border-[var(--border-secondary)] hover:border-[var(--text-tertiary)]'
          )}
        >
          <MagnifyingGlassIcon
            className={cn(
              'absolute left-4 w-5 h-5 transition-colors duration-150',
              isFocused ? 'text-[var(--sage)]' : 'text-[var(--text-tertiary)]'
            )}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder={placeholderText}
            className={cn(
              'w-full h-14 pl-12 pr-28',
              'bg-transparent text-[var(--text-primary)]',
              'placeholder:text-[var(--text-tertiary)]',
              'font-medium text-base',
              'rounded-2xl',
              'focus:outline-none'
            )}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-20 p-1.5 rounded-full hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] transition-colors"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className={cn(
              'absolute right-2 h-10 px-5 rounded-xl',
              'bg-[var(--sage)] text-white text-sm font-semibold',
              'hover:bg-[var(--sage-dark)] transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-[var(--sage)] focus:ring-offset-2 dark:focus:ring-offset-[var(--bg-primary)]'
            )}
          >
            {buttonText}
          </button>
        </div>
      </form>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {isFocused && !query && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute z-50 top-full left-0 right-0 mt-2',
              'bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-primary)]',
              'shadow-lg overflow-hidden'
            )}
          >
            <div className="p-4">
              <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
                {popular}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handlePopularClick(term)}
                    className={cn(
                      'px-3 py-2 rounded-lg text-sm font-medium',
                      'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]',
                      'hover:bg-[var(--sage)]/10 hover:text-[var(--sage)] transition-colors'
                    )}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
