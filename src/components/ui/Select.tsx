'use client';

import { Fragment } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { ChevronUpDownIcon, CheckIcon } from '@heroicons/react/20/solid';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = 'აირჩიეთ...',
  error,
  disabled,
  className,
}: SelectProps) {
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={cn('w-full', className)}>
      <Listbox value={value} onChange={onChange} disabled={disabled}>
        {({ open }) => (
          <>
            {label && (
              <Listbox.Label
                className={cn(
                  'block text-sm font-medium mb-1.5 transition-colors duration-150',
                  open ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]',
                  error && 'text-[var(--error)]'
                )}
              >
                {label}
              </Listbox.Label>
            )}

            <div className="relative">
              <Listbox.Button
                className={cn(
                  'relative w-full h-11 pl-4 pr-10 rounded-lg',
                  'bg-[var(--bg-elevated)] border border-[var(--border-primary)]',
                  'text-left text-sm font-medium',
                  'transition-all duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]',
                  'focus:outline-none focus:border-[var(--sage)] focus:ring-2 focus:ring-[var(--sage)]/15',
                  'hover:border-[var(--border-secondary)]',
                  open && 'border-[var(--sage)] ring-2 ring-[var(--sage)]/15',
                  error && 'border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/10',
                  'disabled:bg-[var(--bg-tertiary)] disabled:cursor-not-allowed disabled:opacity-60'
                )}
              >
                <span
                  className={cn(
                    'block truncate',
                    selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'
                  )}
                >
                  {selectedOption?.label || placeholder}
                </span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <ChevronUpDownIcon
                    className={cn(
                      'w-5 h-5 transition-transform duration-150',
                      open ? 'text-[var(--sage)] rotate-180' : 'text-[var(--text-tertiary)]'
                    )}
                    aria-hidden="true"
                  />
                </span>
              </Listbox.Button>

              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <Listbox.Options
                  className={cn(
                    'absolute z-50 w-full mt-1.5 py-1',
                    'bg-[var(--bg-elevated)] rounded-lg border border-[var(--border-primary)]',
                    'shadow-lg',
                    'max-h-60 overflow-auto smooth-scroll',
                    'focus:outline-none'
                  )}
                >
                  {options.map((option) => (
                    <Listbox.Option
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled}
                      className={({ active, selected }) =>
                        cn(
                          'relative cursor-pointer select-none py-2.5 pl-10 pr-4',
                          'text-sm font-medium transition-colors duration-75',
                          active && 'bg-[var(--bg-tertiary)]',
                          selected && 'text-[var(--sage)]',
                          !selected && !active && 'text-[var(--text-primary)]',
                          option.disabled && 'opacity-50 cursor-not-allowed'
                        )
                      }
                    >
                      {({ selected }) => (
                        <>
                          <span className={cn('block truncate', selected && 'font-semibold')}>
                            {option.label}
                          </span>
                          {selected && (
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--sage)]">
                              <CheckIcon className="w-5 h-5" aria-hidden="true" />
                            </span>
                          )}
                        </>
                      )}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </Transition>
            </div>

            {error && (
              <p className="mt-1.5 text-xs text-[var(--error)]">{error}</p>
            )}
          </>
        )}
      </Listbox>
    </div>
  );
}
