'use client';

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDownIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { Button, Input, Select, SelectOption } from '@/components/ui';

interface FilterPanelProps {
  locale: string;
  categorySlug?: string;
  className?: string;
}

type LocaleKey = 'ka' | 'tr' | 'ru' | 'az' | 'en' | 'hy';

interface LocalizedStrings {
  allMakes: Record<LocaleKey, string>;
  allFuel: Record<LocaleKey, string>;
  allTransmission: Record<LocaleKey, string>;
  allPropertyTypes: Record<LocaleKey, string>;
  allLocations: Record<LocaleKey, string>;
  fuel: Record<string, Record<LocaleKey, string>>;
  transmission: Record<string, Record<LocaleKey, string>>;
  propertyType: Record<string, Record<LocaleKey, string>>;
  locations: Record<string, Record<LocaleKey, string>>;
  labels: Record<string, Record<LocaleKey, string>>;
}

const i18n: LocalizedStrings = {
  allMakes: { ka: 'ყველა მარკა', tr: 'Tüm Markalar', ru: 'Все марки', az: 'Bütün markalar', en: 'All Makes', hy: 'Bolor markaner' },
  allFuel: { ka: 'ყველა', tr: 'Tümü', ru: 'Все', az: 'Hamısı', en: 'All', hy: 'Bolory' },
  allTransmission: { ka: 'ყველა', tr: 'Tümü', ru: 'Все', az: 'Hamısı', en: 'All', hy: 'Bolory' },
  allPropertyTypes: { ka: 'ყველა', tr: 'Tümü', ru: 'Все', az: 'Hamısı', en: 'All', hy: 'Bolory' },
  allLocations: { ka: 'ყველა ქალაქი', tr: 'Tüm Şehirler', ru: 'Все города', az: 'Bütün şəhərlər', en: 'All Cities', hy: 'Bolor qaghaqner' },
  fuel: {
    petrol: { ka: 'ბენზინი', tr: 'Benzin', ru: 'Бензин', az: 'Benzin', en: 'Petrol', hy: 'Benzin' },
    diesel: { ka: 'დიზელი', tr: 'Dizel', ru: 'Дизель', az: 'Dizel', en: 'Diesel', hy: 'Dizel' },
    hybrid: { ka: 'ჰიბრიდი', tr: 'Hibrit', ru: 'Гибрид', az: 'Hibrid', en: 'Hybrid', hy: 'Hibrid' },
    electric: { ka: 'ელექტრო', tr: 'Elektrik', ru: 'Электро', az: 'Elektrik', en: 'Electric', hy: 'Elektrakan' },
    gas: { ka: 'გაზი', tr: 'LPG', ru: 'Газ', az: 'Qaz', en: 'LPG/Gas', hy: 'Gaz' },
  },
  transmission: {
    automatic: { ka: 'ავტომატური', tr: 'Otomatik', ru: 'Автомат', az: 'Avtomat', en: 'Automatic', hy: 'Avtomatik' },
    manual: { ka: 'მექანიკური', tr: 'Manuel', ru: 'Механика', az: 'Mexaniki', en: 'Manual', hy: 'Mekhanikan' },
    tiptronic: { ka: 'ტიპტრონიკი', tr: 'Tiptronic', ru: 'Типтроник', az: 'Tiptronik', en: 'Tiptronic', hy: 'Tiptronik' },
  },
  propertyType: {
    apartment: { ka: 'ბინა', tr: 'Daire', ru: 'Квартира', az: 'Mənzil', en: 'Apartment', hy: 'Bnakaran' },
    house: { ka: 'სახლი', tr: 'Ev', ru: 'Дом', az: 'Ev', en: 'House', hy: 'Tun' },
    commercial: { ka: 'კომერციული', tr: 'Ticari', ru: 'Коммерция', az: 'Kommersiya', en: 'Commercial', hy: 'Arrevtrayin' },
    land: { ka: 'მიწა', tr: 'Arsa', ru: 'Земля', az: 'Torpaq', en: 'Land', hy: 'Hogh' },
  },
  locations: {
    tbilisi: { ka: 'თბილისი', tr: 'Tiflis', ru: 'Тбилиси', az: 'Tbilisi', en: 'Tbilisi', hy: 'Tbilisi' },
    batumi: { ka: 'ბათუმი', tr: 'Batum', ru: 'Батуми', az: 'Batumi', en: 'Batumi', hy: 'Batumi' },
    kutaisi: { ka: 'ქუთაისი', tr: 'Kutaisi', ru: 'Кутаиси', az: 'Kutaisi', en: 'Kutaisi', hy: 'Kutaisi' },
    rustavi: { ka: 'რუსთავი', tr: 'Rustavi', ru: 'Рустави', az: 'Rustavi', en: 'Rustavi', hy: 'Rustavi' },
  },
  labels: {
    filters: { ka: 'ფილტრები', tr: 'Filtreler', ru: 'Фильтры', az: 'Filtrlər', en: 'Filters', hy: 'Ztichner' },
    location: { ka: 'ადგილმდებარეობა', tr: 'Konum', ru: 'Местоположение', az: 'Yer', en: 'Location', hy: 'Teghadrutyun' },
    selectCity: { ka: 'აირჩიეთ ქალაქი', tr: 'Şehir seçin', ru: 'Выберите город', az: 'Şəhər seçin', en: 'Select city', hy: 'Yntreq qaghaqi' },
    price: { ka: 'ფასი', tr: 'Fiyat', ru: 'Цена', az: 'Qiymət', en: 'Price', hy: 'Gin' },
    min: { ka: 'მინ', tr: 'Min', ru: 'От', az: 'Min', en: 'Min', hy: 'Min' },
    max: { ka: 'მაქს', tr: 'Max', ru: 'До', az: 'Max', en: 'Max', hy: 'Maks' },
    make: { ka: 'მარკა', tr: 'Marka', ru: 'Марка', az: 'Marka', en: 'Make', hy: 'Marka' },
    year: { ka: 'წელი', tr: 'Yıl', ru: 'Год', az: 'İl', en: 'Year', hy: 'Tari' },
    from: { ka: 'დან', tr: 'dan', ru: 'От', az: 'dan', en: 'From', hy: 'Skzats' },
    to: { ka: 'მდე', tr: 'a kadar', ru: 'До', az: 'dək', en: 'To', hy: 'Minchev' },
    fuel: { ka: 'საწვავი', tr: 'Yakıt', ru: 'Топливо', az: 'Yanacaq', en: 'Fuel', hy: 'Varreliq' },
    transmission: { ka: 'ტრანსმისია', tr: 'Vites', ru: 'КПП', az: 'Sürətlər qutusu', en: 'Transmission', hy: 'Poxancumatupak' },
    mileage: { ka: 'გარბენი', tr: 'Km', ru: 'Пробег', az: 'Yürüş', en: 'Mileage', hy: 'Vazq' },
    propertyType: { ka: 'ტიპი', tr: 'Tip', ru: 'Тип', az: 'Tip', en: 'Type', hy: 'Tesak' },
    rooms: { ka: 'ოთახები', tr: 'Oda', ru: 'Комнаты', az: 'Otaq', en: 'Rooms', hy: 'Senyaqner' },
    area: { ka: 'ფართი (მ²)', tr: 'Alan (m²)', ru: 'Площадь (м²)', az: 'Sahə (m²)', en: 'Area (m²)', hy: 'Taratsutyun (m²)' },
    apply: { ka: 'გამოყენება', tr: 'Uygula', ru: 'Применить', az: 'Tətbiq et', en: 'Apply Filters', hy: 'Kirrarel' },
    clear: { ka: 'გასუფთავება', tr: 'Temizle', ru: 'Сбросить', az: 'Təmizlə', en: 'Clear All', hy: 'Maqrel' },
  },
};

function getLocalizedLabel(key: string, locale: string): string {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return i18n.labels[key]?.[l as LocaleKey] || key;
}

function getCarMakes(locale: string): SelectOption[] {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return [
    { value: '', label: i18n.allMakes[l as LocaleKey] },
    { value: 'bmw', label: 'BMW' },
    { value: 'mercedes', label: 'Mercedes-Benz' },
    { value: 'toyota', label: 'Toyota' },
    { value: 'lexus', label: 'Lexus' },
    { value: 'hyundai', label: 'Hyundai' },
    { value: 'kia', label: 'Kia' },
    { value: 'volkswagen', label: 'Volkswagen' },
    { value: 'audi', label: 'Audi' },
    { value: 'ford', label: 'Ford' },
    { value: 'honda', label: 'Honda' },
    { value: 'nissan', label: 'Nissan' },
    { value: 'mazda', label: 'Mazda' },
    { value: 'subaru', label: 'Subaru' },
    { value: 'porsche', label: 'Porsche' },
  ];
}

function getFuelTypes(locale: string): SelectOption[] {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return [
    { value: '', label: i18n.allFuel[l as LocaleKey] },
    { value: 'petrol', label: i18n.fuel.petrol[l as LocaleKey] },
    { value: 'diesel', label: i18n.fuel.diesel[l as LocaleKey] },
    { value: 'hybrid', label: i18n.fuel.hybrid[l as LocaleKey] },
    { value: 'electric', label: i18n.fuel.electric[l as LocaleKey] },
    { value: 'gas', label: i18n.fuel.gas[l as LocaleKey] },
  ];
}

function getTransmissions(locale: string): SelectOption[] {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return [
    { value: '', label: i18n.allTransmission[l as LocaleKey] },
    { value: 'automatic', label: i18n.transmission.automatic[l as LocaleKey] },
    { value: 'manual', label: i18n.transmission.manual[l as LocaleKey] },
    { value: 'tiptronic', label: i18n.transmission.tiptronic[l as LocaleKey] },
  ];
}

function getPropertyTypes(locale: string): SelectOption[] {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return [
    { value: '', label: i18n.allPropertyTypes[l as LocaleKey] },
    { value: 'apartment', label: i18n.propertyType.apartment[l as LocaleKey] },
    { value: 'house', label: i18n.propertyType.house[l as LocaleKey] },
    { value: 'commercial', label: i18n.propertyType.commercial[l as LocaleKey] },
    { value: 'land', label: i18n.propertyType.land[l as LocaleKey] },
  ];
}

function getLocations(locale: string): SelectOption[] {
  const l = (locale === 'ka' || locale === 'tr' || locale === 'ru' || locale === 'az' || locale === 'en' || locale === 'hy') ? locale : 'en';
  return [
    { value: '', label: i18n.allLocations[l as LocaleKey] },
    { value: 'tbilisi', label: i18n.locations.tbilisi[l as LocaleKey] },
    { value: 'batumi', label: i18n.locations.batumi[l as LocaleKey] },
    { value: 'kutaisi', label: i18n.locations.kutaisi[l as LocaleKey] },
    { value: 'rustavi', label: i18n.locations.rustavi[l as LocaleKey] },
  ];
}

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function FilterSection({ title, children, defaultOpen = true }: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[var(--border-primary)] last:border-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 text-left"
      >
        <span className="text-sm font-semibold text-[var(--text-secondary)]">{title}</span>
        <ChevronDownIcon
          className={cn(
            'w-4 h-4 text-[var(--text-tertiary)] transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-4 space-y-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FilterPanel({ locale, categorySlug, className }: FilterPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const carMakes = useMemo(() => getCarMakes(locale), [locale]);
  const fuelTypes = useMemo(() => getFuelTypes(locale), [locale]);
  const transmissions = useMemo(() => getTransmissions(locale), [locale]);
  const propertyTypes = useMemo(() => getPropertyTypes(locale), [locale]);
  const locations = useMemo(() => getLocations(locale), [locale]);

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('min_price') || '',
    maxPrice: searchParams.get('max_price') || '',
    make: searchParams.get('make') || '',
    yearFrom: searchParams.get('year_from') || '',
    yearTo: searchParams.get('year_to') || '',
    fuelType: searchParams.get('fuel_type') || '',
    transmission: searchParams.get('transmission') || '',
    mileageMin: searchParams.get('mileage_min') || '',
    mileageMax: searchParams.get('mileage_max') || '',
    propertyType: searchParams.get('property_type') || '',
    rooms: searchParams.get('rooms') || '',
    areaMin: searchParams.get('area_min') || '',
    areaMax: searchParams.get('area_max') || '',
  });

  const updateFilter = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(filters).forEach(([key, value]) => {
      const paramKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      if (value) {
        params.set(paramKey, value);
      } else {
        params.delete(paramKey);
      }
    });

    router.push(`/${locale}/search?${params.toString()}`);
    setIsMobileOpen(false);
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      make: '',
      yearFrom: '',
      yearTo: '',
      fuelType: '',
      transmission: '',
      mileageMin: '',
      mileageMax: '',
      propertyType: '',
      rooms: '',
      areaMin: '',
      areaMax: '',
    });

    const params = new URLSearchParams();
    const q = searchParams.get('q');
    const category = searchParams.get('category');
    if (q) params.set('q', q);
    if (category) params.set('category', category);

    router.push(`/${locale}/search?${params.toString()}`);
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const isCars = categorySlug === 'cars';
  const isRealEstate = categorySlug === 'real-estate';

  const filterContent = (
    <div className="space-y-0">
      {/* Location */}
      <FilterSection title={getLocalizedLabel('location', locale)}>
        <Select
          options={locations}
          value={filters.location}
          onChange={(v) => updateFilter('location', v)}
          placeholder={getLocalizedLabel('selectCity', locale)}
        />
      </FilterSection>

      {/* Price range */}
      <FilterSection title={getLocalizedLabel('price', locale)}>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder={getLocalizedLabel('min', locale)}
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
          />
          <Input
            type="number"
            placeholder={getLocalizedLabel('max', locale)}
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
          />
        </div>
      </FilterSection>

      {/* Car-specific filters */}
      {isCars && (
        <>
          <FilterSection title={getLocalizedLabel('make', locale)}>
            <Select
              options={carMakes}
              value={filters.make}
              onChange={(v) => updateFilter('make', v)}
            />
          </FilterSection>

          <FilterSection title={getLocalizedLabel('year', locale)}>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={getLocalizedLabel('from', locale)}
                value={filters.yearFrom}
                onChange={(e) => updateFilter('yearFrom', e.target.value)}
              />
              <Input
                type="number"
                placeholder={getLocalizedLabel('to', locale)}
                value={filters.yearTo}
                onChange={(e) => updateFilter('yearTo', e.target.value)}
              />
            </div>
          </FilterSection>

          <FilterSection title={getLocalizedLabel('mileage', locale)}>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={getLocalizedLabel('min', locale)}
                value={filters.mileageMin}
                onChange={(e) => updateFilter('mileageMin', e.target.value)}
              />
              <Input
                type="number"
                placeholder={getLocalizedLabel('max', locale)}
                value={filters.mileageMax}
                onChange={(e) => updateFilter('mileageMax', e.target.value)}
              />
            </div>
          </FilterSection>

          <FilterSection title={getLocalizedLabel('fuel', locale)}>
            <Select
              options={fuelTypes}
              value={filters.fuelType}
              onChange={(v) => updateFilter('fuelType', v)}
            />
          </FilterSection>

          <FilterSection title={getLocalizedLabel('transmission', locale)}>
            <Select
              options={transmissions}
              value={filters.transmission}
              onChange={(v) => updateFilter('transmission', v)}
            />
          </FilterSection>
        </>
      )}

      {/* Real estate specific filters */}
      {isRealEstate && (
        <>
          <FilterSection title={getLocalizedLabel('propertyType', locale)}>
            <Select
              options={propertyTypes}
              value={filters.propertyType}
              onChange={(v) => updateFilter('propertyType', v)}
            />
          </FilterSection>

          <FilterSection title={getLocalizedLabel('rooms', locale)}>
            <div className="flex flex-wrap gap-2">
              {['1', '2', '3', '4', '5+'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => updateFilter('rooms', filters.rooms === num ? '' : num)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium',
                    'border transition-colors',
                    filters.rooms === num
                      ? 'border-[var(--sage)] bg-[var(--sage)] text-white'
                      : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--border-secondary)]'
                  )}
                >
                  {num}
                </button>
              ))}
            </div>
          </FilterSection>

          <FilterSection title={getLocalizedLabel('area', locale)}>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={getLocalizedLabel('min', locale)}
                value={filters.areaMin}
                onChange={(e) => updateFilter('areaMin', e.target.value)}
              />
              <Input
                type="number"
                placeholder={getLocalizedLabel('max', locale)}
                value={filters.areaMax}
                onChange={(e) => updateFilter('areaMax', e.target.value)}
              />
            </div>
          </FilterSection>
        </>
      )}

      {/* Action buttons */}
      <div className="pt-4 space-y-2">
        <Button onClick={applyFilters} className="w-full">
          {getLocalizedLabel('apply', locale)}
        </Button>
        {activeFilterCount > 0 && (
          <Button variant="ghost" onClick={clearFilters} className="w-full">
            {getLocalizedLabel('clear', locale)}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop filter panel */}
      <aside
        className={cn(
          'hidden lg:block w-72 flex-shrink-0',
          'bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-primary)]',
          'p-4 transition-colors',
          className
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-[var(--text-primary)]">
            {getLocalizedLabel('filters', locale)}
          </h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--sage)] text-white text-xs font-medium">
              {activeFilterCount}
            </span>
          )}
        </div>
        {filterContent}
      </aside>

      {/* Mobile filter button */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30">
        <Button
          onClick={() => setIsMobileOpen(true)}
          className="w-full shadow-[var(--shadow-xl)]"
          leftIcon={<AdjustmentsHorizontalIcon className="w-5 h-5" />}
        >
          {getLocalizedLabel('filters', locale)}
          {activeFilterCount > 0 && (
            <span className="ml-2 px-1.5 py-0.5 rounded-full bg-white/20 text-xs">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed inset-x-0 bottom-0 z-50 bg-[var(--bg-primary)] rounded-t-2xl max-h-[85vh] overflow-hidden transition-colors"
            >
              <div className="flex items-center justify-between p-4 border-b border-[var(--border-primary)]">
                <h2 className="font-bold text-lg text-[var(--text-primary)]">
                  {getLocalizedLabel('filters', locale)}
                </h2>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 -mr-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] transition-colors"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto smooth-scroll max-h-[calc(85vh-64px)]">
                {filterContent}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
