'use client';

import { motion } from 'framer-motion';
import { HeartIcon, TrashIcon } from '@heroicons/react/24/outline';
import { ListingGrid } from '@/components/listings/ListingGrid';
import { Button } from '@/components/ui';
import { useFavorites } from '@/contexts/FavoritesContext';
import { sampleListings } from '@/lib/sample-data';
import Link from 'next/link';

interface FavoritesPageProps {
  params: { locale: string };
}

export default function FavoritesPage({ params }: FavoritesPageProps) {
  const { locale } = params;
  const { favorites, clearFavorites } = useFavorites();

  const favoriteListings = sampleListings.filter((listing) =>
    favorites.includes(listing.id)
  );

  const t = {
    ka: {
      title: 'ფავორიტები',
      subtitle: 'თქვენი შენახული განცხადებები',
      empty: 'ფავორიტები ცარიელია',
      emptyDesc: 'დაამატეთ განცხადებები ფავორიტებში მათზე გულის ხატულაზე დაჭერით',
      browse: 'განცხადებების ნახვა',
      clearAll: 'გასუფთავება',
      items: 'განცხადება',
    },
    tr: {
      title: 'Favoriler',
      subtitle: 'Kaydettiğiniz ilanlar',
      empty: 'Favorileriniz boş',
      emptyDesc: 'İlanları favorilere eklemek için kalp simgesine tıklayın',
      browse: 'İlanları Görüntüle',
      clearAll: 'Temizle',
      items: 'ilan',
    },
    ru: {
      title: 'Избранное',
      subtitle: 'Сохраненные объявления',
      empty: 'В избранном пусто',
      emptyDesc: 'Нажмите на сердечко, чтобы добавить объявление в избранное',
      browse: 'Смотреть объявления',
      clearAll: 'Очистить',
      items: 'объявл.',
    },
    az: {
      title: 'Sevimlilər',
      subtitle: 'Saxladığınız elanlar',
      empty: 'Sevimliləriniz boşdur',
      emptyDesc: 'Elanları sevimlilərə əlavə etmək üçün ürək simvoluna basın',
      browse: 'Elanlara baxın',
      clearAll: 'Təmizlə',
      items: 'elan',
    },
    en: {
      title: 'Favorites',
      subtitle: 'Your saved listings',
      empty: 'No favorites yet',
      emptyDesc: 'Click the heart icon on listings to save them here',
      browse: 'Browse Listings',
      clearAll: 'Clear All',
      items: 'items',
    },
    hy: {
      title: 'Nakhyntratsnery',
      subtitle: 'Dzer pahpanvats haytararutyunnery',
      empty: 'Nakhyntratsnery datark en',
      emptyDesc: 'Srtiki nshany sarkeq haytararutyunnery pahpanelu hamar',
      browse: 'Ditrel haytararutyunnery',
      clearAll: 'Maqrrel',
      items: 'hayt.',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-primary)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-2">
              {text.title}
            </h1>
            <p className="text-[var(--text-tertiary)]">
              {favoriteListings.length > 0
                ? `${favoriteListings.length} ${text.items}`
                : text.subtitle}
            </p>
          </div>

          {favorites.length > 0 && (
            <Button
              variant="ghost"
              onClick={clearFavorites}
              leftIcon={<TrashIcon className="w-4 h-4" />}
              className="text-[var(--text-tertiary)] hover:text-[var(--error)]"
            >
              {text.clearAll}
            </Button>
          )}
        </div>

        {/* Content */}
        {favoriteListings.length > 0 ? (
          <ListingGrid listings={favoriteListings} locale={locale} columns={4} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 lg:py-24"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
              <HeartIcon className="w-10 h-10 text-[var(--text-tertiary)]" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              {text.empty}
            </h2>
            <p className="text-[var(--text-tertiary)] mb-8 max-w-md mx-auto">
              {text.emptyDesc}
            </p>
            <Link href={`/${locale}/search`}>
              <Button>{text.browse}</Button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
