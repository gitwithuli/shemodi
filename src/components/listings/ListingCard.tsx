'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  HeartIcon,
  MapPinIcon,
  CameraIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { cn, formatPrice } from '@/lib/utils';
import { useFavorites } from '@/contexts/FavoritesContext';
import type { SearchDocument } from '@/lib/search/meilisearch';

interface ListingCardProps {
  listing: SearchDocument;
  locale: string;
  index?: number;
}

export function ListingCard({ listing, locale, index = 0 }: ListingCardProps) {
  const [imageError, setImageError] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFavorited = isFavorite(listing.id);

  const title = locale === 'tr'
    ? listing.titleTr || listing.titleKa
    : locale === 'ru'
    ? listing.titleRu || listing.titleKa
    : locale === 'az'
    ? listing.titleAz || listing.titleKa
    : locale === 'hy'
    ? listing.titleHy || listing.titleKa
    : locale === 'en'
    ? listing.titleEn || listing.titleKa
    : listing.titleKa;

  const isPromoted = listing.promotedUntil && listing.promotedUntil > Date.now();
  const promotionTier = listing.promotionTier || 'standard';
  const imageUrl = listing.thumbnail || listing.images?.[0];
  const imageCount = listing.images?.length || 0;

  const getBadgeConfig = () => {
    if (!isPromoted || promotionTier === 'standard') return null;

    const configs = {
      premium: {
        bg: 'bg-gradient-to-r from-amber-500 to-yellow-400',
        text: { ka: 'PREMIUM', tr: 'PREMIUM', ru: 'ПРЕМИУМ', en: 'PREMIUM', az: 'PREMİUM', hy: 'Պdelays DELAYS' },
        icon: '👑',
      },
      vip: {
        bg: 'bg-gradient-to-r from-purple-600 to-indigo-500',
        text: { ka: 'VIP', tr: 'VIP', ru: 'VIP', en: 'VIP', az: 'VIP', hy: 'VIP' },
        icon: '⭐',
      },
      featured: {
        bg: 'bg-[var(--sage)]',
        text: { ka: 'გამორჩეული', tr: 'Öne Çıkan', ru: 'Топ', en: 'Featured', az: 'Seçilmiş', hy: 'Arandznahats' },
        icon: null,
      },
    };

    return configs[promotionTier as keyof typeof configs] || null;
  };

  const badgeConfig = getBadgeConfig();

  const carDetails = listing.make && listing.model
    ? `${listing.make} ${listing.model}${listing.year ? ` • ${listing.year}` : ''}`
    : null;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(listing.id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.1, 0.25, 1] }}
      className="group"
    >
      <Link href={`/${locale}/listings/${listing.slug}`}>
        <div className="relative">
          {/* Image container - Airbnb style rounded corners */}
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[var(--bg-tertiary)]">
            {imageUrl && !imageError ? (
              <Image
                src={imageUrl}
                alt={title || 'Listing'}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <CameraIcon className="w-12 h-12 text-[var(--text-tertiary)]" />
              </div>
            )}

            {/* Gradient overlay for better badge visibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            {/* Favorite button */}
            <button
              onClick={handleFavoriteClick}
              className={cn(
                'absolute top-3 right-3 p-2 rounded-full transition-all duration-200',
                'hover:scale-110',
                isFavorited
                  ? 'bg-white dark:bg-[var(--bg-elevated)] text-[var(--error)]'
                  : 'bg-white/80 dark:bg-[var(--bg-elevated)]/80 backdrop-blur-sm text-[var(--text-secondary)] hover:bg-white dark:hover:bg-[var(--bg-elevated)] hover:text-[var(--error)]'
              )}
            >
              {isFavorited ? (
                <HeartSolidIcon className="w-5 h-5" />
              ) : (
                <HeartIcon className="w-5 h-5" />
              )}
            </button>

            {/* Promotion tier badge */}
            {badgeConfig && (
              <div className={cn(
                'absolute top-3 left-3 px-2.5 py-1 text-white text-xs font-bold rounded-full flex items-center gap-1 shadow-lg',
                badgeConfig.bg
              )}>
                {badgeConfig.icon && <span>{badgeConfig.icon}</span>}
                {badgeConfig.text[locale as keyof typeof badgeConfig.text] || badgeConfig.text.en}
              </div>
            )}

            {/* Image count */}
            {imageCount > 1 && (
              <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-medium rounded-full flex items-center gap-1">
                <CameraIcon className="w-3.5 h-3.5" />
                {imageCount}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="pt-3">
            {/* Location */}
            <div className="flex items-center gap-1 text-[var(--text-tertiary)] text-sm mb-1">
              <MapPinIcon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{listing.locationName}</span>
            </div>

            {/* Title */}
            <h3 className="font-semibold text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--sage)] transition-colors">
              {title}
            </h3>

            {/* Car details */}
            {carDetails && (
              <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
                {carDetails}
                {listing.mileage && ` • ${(listing.mileage / 1000).toFixed(0)}K km`}
              </p>
            )}

            {/* Price */}
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-lg font-bold text-[var(--text-primary)] price-tag">
                {formatPrice(listing.price, listing.currency)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
