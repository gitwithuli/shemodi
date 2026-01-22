'use client';

import { cn } from '@/lib/utils';
import { ListingCard } from './ListingCard';
import { SkeletonListingGrid } from '@/components/ui';
import type { SearchDocument } from '@/lib/search/meilisearch';

interface ListingGridProps {
  listings: SearchDocument[];
  locale: string;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
  columns?: 2 | 3 | 4;
}

export function ListingGrid({
  listings,
  locale,
  isLoading = false,
  emptyMessage,
  className,
  columns = 4,
}: ListingGridProps) {
  if (isLoading) {
    return <SkeletonListingGrid count={8} />;
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 text-center">
        <div className="w-16 sm:w-20 h-16 sm:h-20 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center mb-4 transition-colors">
          <svg
            className="w-8 sm:w-10 h-8 sm:h-10 text-[var(--text-tertiary)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mb-2">
          {locale === 'ru'
            ? 'Ничего не найдено'
            : locale === 'en'
            ? 'No results found'
            : 'შედეგები ვერ მოიძებნა'}
        </h3>
        <p className="text-sm text-[var(--text-tertiary)] max-w-md">
          {emptyMessage ||
            (locale === 'ru'
              ? 'Попробуйте изменить фильтры или поисковый запрос'
              : locale === 'en'
              ? 'Try adjusting your filters or search query'
              : 'სცადეთ ფილტრების ან საძიებო სიტყვის შეცვლა')}
        </p>
      </div>
    );
  }

  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  return (
    <div className={cn('grid gap-4 md:gap-6', columnClasses[columns], className)}>
      {listings.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          locale={locale}
          index={index}
        />
      ))}
    </div>
  );
}
