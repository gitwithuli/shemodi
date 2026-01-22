'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import {
  PlusCircleIcon,
  EyeIcon,
  HeartIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

interface MyListingsPageProps {
  params: { locale: string };
}

interface Listing {
  id: string;
  slug: string;
  titleKa: string;
  titleTr?: string | null;
  titleRu?: string | null;
  titleAz?: string | null;
  titleEn?: string | null;
  titleHy?: string | null;
  price: number;
  currency: string;
  status: string;
  thumbnail: string | null;
  viewsCount: number;
  favoritesCount: number;
  createdAt: string;
  categorySlug?: string | null;
  locationNameKa?: string | null;
  locationNameEn?: string | null;
}

interface Stats {
  active: number;
  pending: number;
  sold: number;
  hidden: number;
}

export default function MyListingsPage({ params }: MyListingsPageProps) {
  const { locale } = params;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [stats, setStats] = useState<Stats>({ active: 0, pending: 0, sold: 0, hidden: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);

  const t = {
    ka: {
      title: 'ჩემი განცხადებები',
      subtitle: 'მართეთ თქვენი განცხადებები',
      newListing: 'დამატება',
      empty: 'განცხადებები არ გაქვთ',
      emptyDesc: 'დაამატეთ პირველი განცხადება და დაიწყეთ გაყიდვა',
      all: 'ყველა',
      active: 'აქტიური',
      pending: 'მოლოდინში',
      sold: 'გაყიდული',
      hidden: 'დამალული',
      views: 'ნახვა',
      favorites: 'ფავორიტი',
      edit: 'რედაქტირება',
      delete: 'წაშლა',
      confirmDelete: 'ნამდვილად გსურთ წაშლა?',
    },
    tr: {
      title: 'İlanlarım',
      subtitle: 'İlanlarınızı yönetin',
      newListing: 'Yeni İlan',
      empty: 'Henüz ilanınız yok',
      emptyDesc: 'İlk ilanınızı ekleyin ve satmaya başlayın',
      all: 'Tümü',
      active: 'Aktif',
      pending: 'Beklemede',
      sold: 'Satıldı',
      hidden: 'Gizli',
      views: 'görüntüleme',
      favorites: 'favori',
      edit: 'Düzenle',
      delete: 'Sil',
      confirmDelete: 'Silmek istediğinizden emin misiniz?',
    },
    ru: {
      title: 'Мои объявления',
      subtitle: 'Управляйте объявлениями',
      newListing: 'Новое',
      empty: 'У вас нет объявлений',
      emptyDesc: 'Добавьте первое объявление и начните продавать',
      all: 'Все',
      active: 'Активные',
      pending: 'На модерации',
      sold: 'Проданные',
      hidden: 'Скрытые',
      views: 'просм.',
      favorites: 'в избр.',
      edit: 'Изменить',
      delete: 'Удалить',
      confirmDelete: 'Вы уверены, что хотите удалить?',
    },
    az: {
      title: 'Elanlarım',
      subtitle: 'Elanlarınızı idarə edin',
      newListing: 'Yeni Elan',
      empty: 'Hələ elanınız yoxdur',
      emptyDesc: 'İlk elanınızı əlavə edin və satmağa başlayın',
      all: 'Hamısı',
      active: 'Aktiv',
      pending: 'Gözləmədə',
      sold: 'Satıldı',
      hidden: 'Gizli',
      views: 'baxış',
      favorites: 'sevimli',
      edit: 'Redaktə',
      delete: 'Sil',
      confirmDelete: 'Silmək istədiyinizə əminsiniz?',
    },
    en: {
      title: 'My Listings',
      subtitle: 'Manage your listings',
      newListing: 'New Listing',
      empty: 'No listings yet',
      emptyDesc: 'Create your first listing and start selling',
      all: 'All',
      active: 'Active',
      pending: 'Pending',
      sold: 'Sold',
      hidden: 'Hidden',
      views: 'views',
      favorites: 'favorites',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Are you sure you want to delete?',
    },
    hy: {
      title: 'Im haytararutyunnery',
      subtitle: 'Karavarek dzer haytararutyunnery',
      newListing: 'Nor',
      empty: 'Haytararutyunner chka',
      emptyDesc: 'Avelacrek arrachin haytararutyuny ev skseq vajarely',
      all: 'Bolory',
      active: 'Aktiv',
      pending: 'Spasoghtsvum e',
      sold: 'Vajarvel e',
      hidden: 'Taqtsvats',
      views: 'ditum',
      favorites: 'havanel',
      edit: 'Khmbagrel',
      delete: 'Jnjel',
      confirmDelete: 'Vstahe eq, vor uxum eq jnjel?',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  useEffect(() => {
    if (!isAuthenticated && !authLoading) return;

    const fetchListings = async () => {
      try {
        const url = filter
          ? `/api/listings/my?status=${filter}`
          : '/api/listings/my';
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setListings(data.listings);
          setStats(data.stats);
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchListings();
    }
  }, [isAuthenticated, authLoading, filter]);

  const handleDelete = async (id: string) => {
    if (!confirm(text.confirmDelete)) return;

    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setListings((prev) => prev.filter((l) => l.id !== id));
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
    }
  };

  const getTitle = (listing: Listing): string => {
    const titles: Record<string, string | null | undefined> = {
      ka: listing.titleKa,
      tr: listing.titleTr,
      ru: listing.titleRu,
      az: listing.titleAz,
      en: listing.titleEn,
      hy: listing.titleHy,
    };
    return titles[locale] || listing.titleKa;
  };

  const formatPrice = (price: number, currency: string): string => {
    const symbols: Record<string, string> = {
      GEL: '₾',
      TRY: '₺',
      AZN: '₼',
      AMD: '֏',
      USD: '$',
      EUR: '€',
    };
    return `${price.toLocaleString()} ${symbols[currency] || currency}`;
  };

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    sold: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    hidden: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--sage)]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-primary)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-2">
              {text.title}
            </h1>
            <p className="text-[var(--text-tertiary)]">{text.subtitle}</p>
          </div>
          <Link href={`/${locale}/post`}>
            <Button leftIcon={<PlusCircleIcon className="w-5 h-5" />}>
              {text.newListing}
            </Button>
          </Link>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: null, label: text.all, count: stats.active + stats.pending + stats.sold + stats.hidden },
            { key: 'active', label: text.active, count: stats.active },
            { key: 'pending', label: text.pending, count: stats.pending },
            { key: 'sold', label: text.sold, count: stats.sold },
            { key: 'hidden', label: text.hidden, count: stats.hidden },
          ].map(({ key, label, count }) => (
            <button
              key={key || 'all'}
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === key
                  ? 'bg-[var(--sage)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        {listings.length > 0 ? (
          <div className="space-y-4">
            {listings.map((listing) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-4 flex gap-4"
              >
                <Link
                  href={`/${locale}/listings/${listing.slug}`}
                  className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-[var(--bg-tertiary)]"
                >
                  {listing.thumbnail ? (
                    <Image
                      src={listing.thumbnail}
                      alt={getTitle(listing)}
                      width={128}
                      height={128}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--text-tertiary)]">
                      <ChartBarIcon className="w-8 h-8" />
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/${locale}/listings/${listing.slug}`}
                        className="text-lg font-semibold text-[var(--text-primary)] hover:text-[var(--sage)] line-clamp-1"
                      >
                        {getTitle(listing)}
                      </Link>
                      <p className="text-xl font-bold text-[var(--sage)] mt-1">
                        {formatPrice(listing.price, listing.currency)}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        statusColors[listing.status]
                      }`}
                    >
                      {text[listing.status as keyof typeof text]}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-sm text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1">
                      <EyeIcon className="w-4 h-4" />
                      {listing.viewsCount} {text.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <HeartIcon className="w-4 h-4" />
                      {listing.favoritesCount} {text.favorites}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <Link href={`/${locale}/listings/${listing.slug}/edit`}>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<PencilIcon className="w-4 h-4" />}
                      >
                        {text.edit}
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<TrashIcon className="w-4 h-4" />}
                      onClick={() => handleDelete(listing.id)}
                      className="text-[var(--error)] hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      {text.delete}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 lg:py-24"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
              <ChartBarIcon className="w-10 h-10 text-[var(--text-tertiary)]" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              {text.empty}
            </h2>
            <p className="text-[var(--text-tertiary)] mb-8 max-w-md mx-auto">
              {text.emptyDesc}
            </p>
            <Link href={`/${locale}/post`}>
              <Button leftIcon={<PlusCircleIcon className="w-5 h-5" />}>
                {text.newListing}
              </Button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
