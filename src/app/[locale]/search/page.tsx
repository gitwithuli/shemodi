import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { ListingGrid } from '@/components/listings/ListingGrid';
import { FilterPanel } from '@/components/search/FilterPanel';
import { SearchBar } from '@/components/search/SearchBar';
import { Select } from '@/components/ui';
import { SkeletonListingGrid } from '@/components/ui/Skeleton';
import { sampleListings } from '@/lib/sample-data';
import { locales } from '@/i18n';

interface SearchPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    category?: string;
    location?: string;
    sort?: string;
    page?: string;
    min_price?: string;
    max_price?: string;
    make?: string;
    year_from?: string;
    year_to?: string;
    fuel_type?: string;
    transmission?: string;
    mileage_min?: string;
    mileage_max?: string;
    property_type?: string;
    rooms?: string;
    area_min?: string;
    area_max?: string;
  }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  setRequestLocale(locale);

  const query = resolvedSearchParams.q;
  const category = resolvedSearchParams.category;
  const sort = resolvedSearchParams.sort || 'newest';
  const minPrice = resolvedSearchParams.min_price ? parseInt(resolvedSearchParams.min_price) : undefined;
  const maxPrice = resolvedSearchParams.max_price ? parseInt(resolvedSearchParams.max_price) : undefined;
  const make = resolvedSearchParams.make;
  const yearFrom = resolvedSearchParams.year_from ? parseInt(resolvedSearchParams.year_from) : undefined;
  const yearTo = resolvedSearchParams.year_to ? parseInt(resolvedSearchParams.year_to) : undefined;
  const fuelType = resolvedSearchParams.fuel_type;
  const transmission = resolvedSearchParams.transmission;
  const mileageMin = resolvedSearchParams.mileage_min ? parseInt(resolvedSearchParams.mileage_min) : undefined;
  const mileageMax = resolvedSearchParams.mileage_max ? parseInt(resolvedSearchParams.mileage_max) : undefined;
  const propertyType = resolvedSearchParams.property_type;
  const rooms = resolvedSearchParams.rooms;
  const areaMin = resolvedSearchParams.area_min ? parseInt(resolvedSearchParams.area_min) : undefined;
  const areaMax = resolvedSearchParams.area_max ? parseInt(resolvedSearchParams.area_max) : undefined;

  let filteredListings = [...sampleListings];

  if (query) {
    const q = query.toLowerCase();
    filteredListings = filteredListings.filter(
      (l) =>
        l.titleKa.toLowerCase().includes(q) ||
        l.titleTr?.toLowerCase().includes(q) ||
        l.titleAz?.toLowerCase().includes(q) ||
        l.titleEn?.toLowerCase().includes(q) ||
        l.titleHy?.toLowerCase().includes(q) ||
        l.make?.toLowerCase().includes(q) ||
        l.model?.toLowerCase().includes(q)
    );
  }

  if (category) {
    filteredListings = filteredListings.filter((l) => l.categorySlug === category);
  }

  if (minPrice !== undefined) {
    filteredListings = filteredListings.filter((l) => l.price >= minPrice);
  }

  if (maxPrice !== undefined) {
    filteredListings = filteredListings.filter((l) => l.price <= maxPrice);
  }

  if (make) {
    filteredListings = filteredListings.filter((l) => l.make?.toLowerCase() === make.toLowerCase());
  }

  if (yearFrom !== undefined) {
    filteredListings = filteredListings.filter((l) => l.year && l.year >= yearFrom);
  }

  if (yearTo !== undefined) {
    filteredListings = filteredListings.filter((l) => l.year && l.year <= yearTo);
  }

  if (fuelType) {
    filteredListings = filteredListings.filter((l) => l.fuelType?.toLowerCase() === fuelType.toLowerCase());
  }

  if (transmission) {
    filteredListings = filteredListings.filter((l) => l.transmission?.toLowerCase() === transmission.toLowerCase());
  }

  if (mileageMin !== undefined) {
    filteredListings = filteredListings.filter((l) => l.mileage && l.mileage >= mileageMin);
  }

  if (mileageMax !== undefined) {
    filteredListings = filteredListings.filter((l) => l.mileage && l.mileage <= mileageMax);
  }

  if (propertyType) {
    filteredListings = filteredListings.filter((l) => l.propertyType?.toLowerCase() === propertyType.toLowerCase());
  }

  if (rooms) {
    const roomNum = rooms === '5+' ? 5 : parseInt(rooms);
    if (rooms === '5+') {
      filteredListings = filteredListings.filter((l) => l.rooms && l.rooms >= roomNum);
    } else {
      filteredListings = filteredListings.filter((l) => l.rooms === roomNum);
    }
  }

  if (areaMin !== undefined) {
    filteredListings = filteredListings.filter((l) => l.areaSqm && l.areaSqm >= areaMin);
  }

  if (areaMax !== undefined) {
    filteredListings = filteredListings.filter((l) => l.areaSqm && l.areaSqm <= areaMax);
  }

  if (sort === 'price_asc') {
    filteredListings.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    filteredListings.sort((a, b) => b.price - a.price);
  } else if (sort === 'oldest') {
    filteredListings.sort((a, b) => a.createdAt - b.createdAt);
  } else {
    filteredListings.sort((a, b) => {
      if (a.promotedUntil && !b.promotedUntil) return -1;
      if (!a.promotedUntil && b.promotedUntil) return 1;
      return b.createdAt - a.createdAt;
    });
  }

  const pageTitle = query
    ? `"${query}" - ${getSearchResultsText(locale)}`
    : category
    ? getCategoryTitle(category, locale)
    : getAllListingsText(locale);

  const resultCount = filteredListings.length;
  const resultText = getResultsText(resultCount, locale);

  const prevText = locale === 'ru' ? 'Назад' : locale === 'az' ? 'Əvvəlki' : locale === 'hy' ? 'Nakhordy' : locale === 'en' ? 'Previous' : 'Önceki';
  const nextText = locale === 'ru' ? 'Далее' : locale === 'az' ? 'Sonrakı' : locale === 'hy' ? 'Hajordy' : locale === 'en' ? 'Next' : 'Sonraki';
  const sortPlaceholder = locale === 'ru' ? 'Сортировка' : locale === 'az' ? 'Sırala' : locale === 'hy' ? 'Dasavorel' : locale === 'en' ? 'Sort by' : 'Sırala';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors">
      {/* Search header */}
      <div className="bg-[var(--bg-elevated)] border-b border-[var(--border-primary)]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4 lg:py-6">
          <div className="lg:hidden mb-4">
            <SearchBar locale={locale} defaultValue={query} />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate">{pageTitle}</h1>
              <p className="text-sm text-[var(--text-tertiary)] mt-1">{resultText}</p>
            </div>

            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="w-full sm:w-48">
                <Select
                  options={getSortOptions(locale)}
                  value={sort}
                  onChange={() => {}}
                  placeholder={sortPlaceholder}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
        <div className="flex gap-6">
          {/* Filter panel - desktop */}
          <FilterPanel locale={locale} categorySlug={category} />

          {/* Listings grid */}
          <div className="flex-1 min-w-0">
            <Suspense fallback={<SkeletonListingGrid count={12} />}>
              <ListingGrid
                listings={filteredListings}
                locale={locale}
                columns={3}
              />
            </Suspense>

            {/* Pagination placeholder */}
            {filteredListings.length > 0 && (
              <div className="mt-8 flex justify-center">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
                  <button
                    disabled
                    className="px-3 sm:px-4 py-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-tertiary)] bg-[var(--bg-elevated)] disabled:opacity-50 text-sm sm:text-base"
                  >
                    {prevText}
                  </button>
                  <span className="px-3 sm:px-4 py-2 rounded-lg bg-[var(--sage)] text-white font-medium text-sm sm:text-base">
                    1
                  </span>
                  <button className="px-3 sm:px-4 py-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--border-secondary)] text-sm sm:text-base transition-colors">
                    2
                  </button>
                  <button className="px-3 sm:px-4 py-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--border-secondary)] text-sm sm:text-base transition-colors">
                    3
                  </button>
                  <button className="px-3 sm:px-4 py-2 rounded-lg border border-[var(--border-primary)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--border-secondary)] text-sm sm:text-base transition-colors">
                    {nextText}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getSearchResultsText(locale: string): string {
  switch (locale) {
    case 'ru': return 'Результаты поиска';
    case 'az': return 'Axtarış nəticələri';
    case 'hy': return 'Voronman ardyunqner';
    case 'en': return 'Search Results';
    default: return 'Arama Sonuçları';
  }
}

function getAllListingsText(locale: string): string {
  switch (locale) {
    case 'ru': return 'Все объявления';
    case 'az': return 'Bütün elanlar';
    case 'hy': return 'Bolor haytararutyunner';
    case 'en': return 'All Listings';
    default: return 'Tüm İlanlar';
  }
}

function getResultsText(count: number, locale: string): string {
  switch (locale) {
    case 'ru': return `Найдено ${count} объявлений`;
    case 'az': return `${count} elan tapıldı`;
    case 'hy': return `${count} haytararutyun gtnvel`;
    case 'en': return `${count} listings found`;
    default: return `${count} ilan bulundu`;
  }
}

function getCategoryTitle(slug: string, locale: string): string {
  const titles: Record<string, { tr: string; ru: string; az: string; hy: string; en: string }> = {
    cars: { tr: 'Araçlar', ru: 'Автомобили', az: 'Avtomobillər', hy: 'Avtomekhenaner', en: 'Cars' },
    'real-estate': { tr: 'Emlak', ru: 'Недвижимость', az: 'Daşınmaz əmlak', hy: 'Ansharj guyq', en: 'Real Estate' },
    electronics: { tr: 'Elektronik', ru: 'Электроника', az: 'Elektronika', hy: 'Elektronika', en: 'Electronics' },
    furniture: { tr: 'Mobilya', ru: 'Мебель', az: 'Mebel', hy: 'Kahuyq', en: 'Furniture' },
  };

  const cat = titles[slug];
  if (!cat) return slug;

  switch (locale) {
    case 'ru': return cat.ru;
    case 'az': return cat.az;
    case 'hy': return cat.hy;
    case 'en': return cat.en;
    default: return cat.tr;
  }
}

function getSortOptions(locale: string) {
  const labels = {
    newest: { tr: 'En yeni', ru: 'Сначала новые', az: 'Ən yeni', hy: 'Noraguynnery', en: 'Newest first' },
    oldest: { tr: 'En eski', ru: 'Сначала старые', az: 'Ən köhnə', hy: 'Hinnery', en: 'Oldest first' },
    price_asc: { tr: 'Fiyat: Düşükten yükseğe', ru: 'Цена: по возрастанию', az: 'Qiymət: Aşağıdan yuxarı', hy: 'Gin: tsatsric bardzr', en: 'Price: Low to High' },
    price_desc: { tr: 'Fiyat: Yüksekten düşüğe', ru: 'Цена: по убыванию', az: 'Qiymət: Yuxarıdan aşağı', hy: 'Gin: bardzric tsatsr', en: 'Price: High to Low' },
  };

  const getLabel = (key: keyof typeof labels) => {
    switch (locale) {
      case 'ru': return labels[key].ru;
      case 'az': return labels[key].az;
      case 'hy': return labels[key].hy;
      case 'en': return labels[key].en;
      default: return labels[key].tr;
    }
  };

  return [
    { value: 'newest', label: getLabel('newest') },
    { value: 'oldest', label: getLabel('oldest') },
    { value: 'price_asc', label: getLabel('price_asc') },
    { value: 'price_desc', label: getLabel('price_desc') },
  ];
}
