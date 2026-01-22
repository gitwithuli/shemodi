'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { locales, localeNames, localeFlags, type Locale } from '@/i18n';

interface LanguageSwitcherProps {
  locale: string;
  variant?: 'default' | 'compact';
}

export function LanguageSwitcher({ locale, variant = 'default' }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLocale = locale as Locale;
  const currentFlag = localeFlags[currentLocale];
  const currentName = localeNames[currentLocale];

  const getNewPath = (newLocale: string) => {
    const pathWithoutLocale = pathname.replace(/^\/(ka|tr|ru|az|en|hy)/, '');
    return `/${newLocale}${pathWithoutLocale || ''}`;
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 transition-colors',
          variant === 'compact'
            ? 'p-2.5 rounded-full hover:bg-[var(--gray-100)] text-[var(--gray-600)]'
            : 'px-4 py-2.5 rounded-xl border border-[var(--gray-300)] hover:border-[var(--gray-400)] bg-white'
        )}
      >
        {variant === 'compact' ? (
          <GlobeAltIcon className="w-5 h-5" />
        ) : (
          <>
            <span className="text-lg">{currentFlag}</span>
            <span className="text-sm font-medium text-[var(--gray-700)]">{currentName}</span>
            <ChevronDownIcon className={cn('w-4 h-4 text-[var(--gray-500)] transition-transform', isOpen && 'rotate-180')} />
          </>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-[var(--gray-200)] py-2 min-w-[180px] z-50"
          >
            {locales.map((loc) => (
              <Link
                key={loc}
                href={getNewPath(loc)}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[var(--gray-50)] transition-colors',
                  locale === loc
                    ? 'text-[var(--sage)] font-medium bg-[var(--sage)]/5'
                    : 'text-[var(--gray-700)]'
                )}
              >
                <span className="text-xl">{localeFlags[loc]}</span>
                <span>{localeNames[loc]}</span>
                {locale === loc && (
                  <span className="ml-auto text-[var(--sage)]">✓</span>
                )}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
