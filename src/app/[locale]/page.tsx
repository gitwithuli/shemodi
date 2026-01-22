import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import {
  MagnifyingGlassIcon,
  SparklesIcon,
  ShieldCheckIcon,
  BanknotesIcon,
  TruckIcon,
} from '@heroicons/react/24/outline';
import { SearchBar } from '@/components/search/SearchBar';
import { ListingGrid } from '@/components/listings/ListingGrid';
import { Button } from '@/components/ui';
import { sampleListings } from '@/lib/sample-data';
import { locales } from '@/i18n';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const carBrands = [
  { name: 'BMW', logo: 'B' },
  { name: 'Mercedes', logo: 'M' },
  { name: 'Toyota', logo: 'T' },
  { name: 'Lexus', logo: 'L' },
  { name: 'Hyundai', logo: 'H' },
  { name: 'Audi', logo: 'A' },
];

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = {
    ka: {
      heroTitle: 'იპოვეთ თქვენი იდეალური მანქანა',
      heroSubtitle: 'საქართველოში ავტომობილების ყიდვა-გაყიდვის უმარტივესი გზა',
      searchPlaceholder: 'ძებნა მარკის, მოდელის ან მდებარეობის მიხედვით...',
      popularBrands: 'პოპულარული ბრენდები',
      featuredCars: 'რჩეული მანქანები',
      viewAll: 'ყველას ნახვა',
      whyChooseUs: 'რატომ ჩვენ?',
      verifiedSellers: 'დადასტურებული გამყიდველები',
      verifiedDesc: 'ყველა გამყიდველი გადამოწმებულია',
      secureDeal: 'უსაფრთხო გარიგება',
      secureDesc: 'თქვენი ფული დაცულია',
      bestPrices: 'საუკეთესო ფასები',
      pricesDesc: 'შეადარეთ ფასები ერთ ადგილას',
      readyToSell: 'გაქვთ მანქანა გასაყიდი?',
      sellDesc: 'დადეთ განცხადება უფასოდ და იპოვეთ მყიდველი',
      postAd: 'განცხადების დამატება',
      stats: { listings: 'განცხადება', users: 'მომხმარებელი', cities: 'ქალაქი' },
    },
    tr: {
      heroTitle: 'Hayalinizdeki Aracı Bulun',
      heroSubtitle: 'Gürcistan\'da araç alım satımının en kolay yolu',
      searchPlaceholder: 'Marka, model veya konum ara...',
      popularBrands: 'Popüler Markalar',
      featuredCars: 'Öne Çıkan Araçlar',
      viewAll: 'Tümünü Gör',
      whyChooseUs: 'Neden Biz?',
      verifiedSellers: 'Onaylı Satıcılar',
      verifiedDesc: 'Tüm satıcılar doğrulanmıştır',
      secureDeal: 'Güvenli İşlem',
      secureDesc: 'Paranız güvende',
      bestPrices: 'En İyi Fiyatlar',
      pricesDesc: 'Fiyatları tek yerde karşılaştırın',
      readyToSell: 'Satılık aracınız mı var?',
      sellDesc: 'İlanınızı ücretsiz verin ve alıcı bulun',
      postAd: 'İlan Ver',
      stats: { listings: 'ilan', users: 'kullanıcı', cities: 'şehir' },
    },
    ru: {
      heroTitle: 'Найдите идеальный автомобиль',
      heroSubtitle: 'Самый простой способ купить и продать авто в Грузии',
      searchPlaceholder: 'Поиск по марке, модели или местоположению...',
      popularBrands: 'Популярные марки',
      featuredCars: 'Рекомендуемые авто',
      viewAll: 'Смотреть все',
      whyChooseUs: 'Почему мы?',
      verifiedSellers: 'Проверенные продавцы',
      verifiedDesc: 'Все продавцы верифицированы',
      secureDeal: 'Безопасные сделки',
      secureDesc: 'Ваши деньги защищены',
      bestPrices: 'Лучшие цены',
      pricesDesc: 'Сравнивайте цены в одном месте',
      readyToSell: 'Хотите продать автомобиль?',
      sellDesc: 'Разместите объявление бесплатно и найдите покупателя',
      postAd: 'Подать объявление',
      stats: { listings: 'объявлений', users: 'пользователей', cities: 'городов' },
    },
    az: {
      heroTitle: 'İdeal Avtomobilinizi Tapın',
      heroSubtitle: 'Gürcüstanda avtomobil alqı-satqısının ən asan yolu',
      searchPlaceholder: 'Marka, model və ya yer axtar...',
      popularBrands: 'Populyar Markalar',
      featuredCars: 'Seçilmiş Avtomobillər',
      viewAll: 'Hamısına Bax',
      whyChooseUs: 'Niyə Biz?',
      verifiedSellers: 'Təsdiqlənmiş Satıcılar',
      verifiedDesc: 'Bütün satıcılar yoxlanılıb',
      secureDeal: 'Təhlükəsiz Əməliyyat',
      secureDesc: 'Pulunuz təhlükəsizdir',
      bestPrices: 'Ən Yaxşı Qiymətlər',
      pricesDesc: 'Qiymətləri bir yerdə müqayisə edin',
      readyToSell: 'Satılıq avtomobiliniz var?',
      sellDesc: 'Elanınızı pulsuz verin və alıcı tapın',
      postAd: 'Elan Ver',
      stats: { listings: 'elan', users: 'istifadəçi', cities: 'şəhər' },
    },
    en: {
      heroTitle: 'Find Your Perfect Car',
      heroSubtitle: 'The easiest way to buy and sell cars in Georgia',
      searchPlaceholder: 'Search by make, model, or location...',
      popularBrands: 'Popular Brands',
      featuredCars: 'Featured Cars',
      viewAll: 'View All',
      whyChooseUs: 'Why Choose Us',
      verifiedSellers: 'Verified Sellers',
      verifiedDesc: 'All sellers are verified',
      secureDeal: 'Secure Deals',
      secureDesc: 'Your money is protected',
      bestPrices: 'Best Prices',
      pricesDesc: 'Compare prices in one place',
      readyToSell: 'Have a car to sell?',
      sellDesc: 'Post your ad for free and find a buyer',
      postAd: 'Post an Ad',
      stats: { listings: 'listings', users: 'users', cities: 'cities' },
    },
    hy: {
      heroTitle: 'Gtek dzer katarial mekhenan',
      heroSubtitle: 'Vrastanom mekhenayi artsinman amenahesht chanachary',
      searchPlaceholder: 'Pntreq markayov, modelov kam teghov...',
      popularBrands: 'Tanrakhan apranishner',
      featuredCars: 'Aranjnacvats mekhenaer',
      viewAll: 'Tesnel bolory',
      whyChooseUs: 'Inchu menk',
      verifiedSellers: 'Hastatsvats vacharoghner',
      verifiedDesc: 'Bolor vacharoghnery stugvats en',
      secureDeal: 'Anvtang gortsarq',
      secureDesc: 'Dzer poxery pashtvats en',
      bestPrices: 'Lavagoyn gner',
      pricesDesc: 'Hamatseq gnery mek teghum',
      readyToSell: 'Vacharvelu mekhena uneq?',
      sellDesc: 'Teghakayeq dzer haytararutyuny anvardzek',
      postAd: 'Teghakayel',
      stats: { listings: 'hayt.', users: 'ogtat.', cities: 'qalaq' },
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  const carListings = sampleListings.filter(l => l.categorySlug === 'cars').slice(0, 8);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors">
      {/* Hero Section - Clean, Airbnb-inspired */}
      <section className="relative bg-[var(--bg-secondary)] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-16 lg:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-[var(--text-primary)] mb-4 tracking-tight leading-tight">
              {text.heroTitle}
            </h1>
            <p className="text-lg lg:text-xl text-[var(--text-secondary)] mb-10">
              {text.heroSubtitle}
            </p>

            {/* Search bar */}
            <div className="max-w-2xl mx-auto">
              <SearchBar locale={locale} placeholder={text.searchPlaceholder} />
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center gap-10 lg:gap-16 mt-12">
              <div className="text-center">
                <div className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">5,200+</div>
                <div className="text-sm text-[var(--text-tertiary)]">{text.stats.listings}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">12,000+</div>
                <div className="text-sm text-[var(--text-tertiary)]">{text.stats.users}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">25+</div>
                <div className="text-sm text-[var(--text-tertiary)]">{text.stats.cities}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Brands */}
      <section className="py-12 lg:py-16 border-b border-[var(--border-primary)]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-6 text-center">
            {text.popularBrands}
          </h2>
          <div className="flex items-center justify-center gap-4 lg:gap-8 flex-wrap">
            {carBrands.map((brand) => (
              <Link
                key={brand.name}
                href={`/${locale}/search?make=${brand.name}`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-[var(--bg-secondary)] transition-colors group"
              >
                <div className="w-16 h-16 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center group-hover:bg-[var(--sage)] transition-colors">
                  <span className="text-2xl font-bold text-[var(--text-secondary)] group-hover:text-white">
                    {brand.logo}
                  </span>
                </div>
                <span className="text-sm font-medium text-[var(--text-secondary)]">{brand.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
              {text.featuredCars}
            </h2>
            <Link href={`/${locale}/search`}>
              <Button variant="ghost">
                {text.viewAll}
              </Button>
            </Link>
          </div>

          <ListingGrid listings={carListings} locale={locale} columns={4} />
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 lg:py-20 bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <h2 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] text-center mb-12">
            {text.whyChooseUs}
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--sage)]/10 flex items-center justify-center">
                <ShieldCheckIcon className="w-8 h-8 text-[var(--sage)]" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">{text.verifiedSellers}</h3>
              <p className="text-[var(--text-secondary)] text-sm">{text.verifiedDesc}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--sage)]/10 flex items-center justify-center">
                <BanknotesIcon className="w-8 h-8 text-[var(--sage)]" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">{text.secureDeal}</h3>
              <p className="text-[var(--text-secondary)] text-sm">{text.secureDesc}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--sage)]/10 flex items-center justify-center">
                <SparklesIcon className="w-8 h-8 text-[var(--sage)]" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">{text.bestPrices}</h3>
              <p className="text-[var(--text-secondary)] text-sm">{text.pricesDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 lg:px-6 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[var(--sage)]/10 flex items-center justify-center">
            <TruckIcon className="w-10 h-10 text-[var(--sage)]" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-4">
            {text.readyToSell}
          </h2>
          <p className="text-lg text-[var(--text-secondary)] mb-8 max-w-xl mx-auto">
            {text.sellDesc}
          </p>
          <Link href={`/${locale}/post`}>
            <Button size="lg">{text.postAd}</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
