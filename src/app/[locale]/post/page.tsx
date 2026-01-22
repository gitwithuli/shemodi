'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

interface PostListingPageProps {
  params: { locale: string };
}

interface Category {
  id: number;
  slug: string;
  nameKa: string;
  nameEn?: string | null;
}

interface Location {
  id: number;
  slug: string;
  nameKa: string;
  nameEn?: string | null;
  kind: string;
}

export default function PostListingPage({ params }: PostListingPageProps) {
  const { locale } = params;
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories] = useState<Category[]>([
    { id: 1, slug: 'cars', nameKa: 'ავტომობილები', nameEn: 'Cars' },
    { id: 2, slug: 'real-estate', nameKa: 'უძრავი ქონება', nameEn: 'Real Estate' },
    { id: 3, slug: 'electronics', nameKa: 'ელექტრონიკა', nameEn: 'Electronics' },
    { id: 4, slug: 'furniture', nameKa: 'ავეჯი', nameEn: 'Furniture' },
    { id: 5, slug: 'clothing', nameKa: 'ტანსაცმელი', nameEn: 'Clothing' },
    { id: 6, slug: 'services', nameKa: 'სერვისები', nameEn: 'Services' },
  ]);
  const [locations] = useState<Location[]>([
    { id: 1, slug: 'turkey', nameKa: 'თურქეთი', nameEn: 'Turkey', kind: 'country' },
    { id: 2, slug: 'istanbul', nameKa: 'სტამბოლი', nameEn: 'Istanbul', kind: 'city' },
    { id: 3, slug: 'georgia', nameKa: 'საქართველო', nameEn: 'Georgia', kind: 'country' },
    { id: 4, slug: 'tbilisi', nameKa: 'თბილისი', nameEn: 'Tbilisi', kind: 'city' },
  ]);

  const [formData, setFormData] = useState({
    categoryId: 0,
    locationId: 0,
    titleKa: '',
    titleEn: '',
    descriptionKa: '',
    descriptionEn: '',
    price: '',
    currency: 'GEL',
    images: [] as string[],
    // Car-specific fields
    make: '',
    model: '',
    year: '',
    mileage: '',
    fuelType: '',
    transmission: '',
    // Real estate-specific fields
    propertyType: '',
    rooms: '',
    areaSqm: '',
    floor: '',
    totalFloors: '',
  });

  const selectedCategory = categories.find(c => c.id === formData.categoryId);
  const isCarsCategory = selectedCategory?.slug === 'cars';
  const isRealEstateCategory = selectedCategory?.slug === 'real-estate';

  const t = {
    ka: {
      title: 'ახალი განცხადება',
      subtitle: 'შეავსეთ ინფორმაცია თქვენი პროდუქტის შესახებ',
      category: 'კატეგორია',
      selectCategory: 'აირჩიეთ კატეგორია',
      location: 'მდებარეობა',
      selectLocation: 'აირჩიეთ მდებარეობა',
      titleLabel: 'სათაური',
      titlePlaceholder: 'მაგ: BMW X5 2019',
      descriptionLabel: 'აღწერა',
      descriptionPlaceholder: 'აღწერეთ თქვენი პროდუქტი...',
      priceLabel: 'ფასი',
      pricePlaceholder: '0',
      images: 'ფოტოები',
      imagesDesc: 'დაამატეთ მინიმუმ 1 ფოტო',
      uploadImages: 'ფოტოების ატვირთვა',
      publish: 'გამოქვეყნება',
      error: 'შეცდომა',
      required: 'სავალდებულო ველი',
      success: 'განცხადება გამოქვეყნდა',
      // Car fields
      make: 'მარკა',
      model: 'მოდელი',
      year: 'წელი',
      mileage: 'გარბენი (კმ)',
      fuelType: 'საწვავის ტიპი',
      transmission: 'გადაცემათა კოლოფი',
      // Real estate fields
      propertyType: 'ქონების ტიპი',
      rooms: 'ოთახები',
      areaSqm: 'ფართი (მ²)',
      floor: 'სართული',
      totalFloors: 'სართულების რაოდენობა',
      // Options
      petrol: 'ბენზინი',
      diesel: 'დიზელი',
      hybrid: 'ჰიბრიდი',
      electric: 'ელექტრო',
      lpg: 'გაზი',
      automatic: 'ავტომატიკა',
      manual: 'მექანიკა',
      apartment: 'ბინა',
      house: 'სახლი',
      commercial: 'კომერციული',
      land: 'მიწა',
    },
    tr: {
      title: 'Yeni İlan',
      subtitle: 'Ürününüz hakkında bilgileri doldurun',
      category: 'Kategori',
      selectCategory: 'Kategori seçin',
      location: 'Konum',
      selectLocation: 'Konum seçin',
      titleLabel: 'Başlık',
      titlePlaceholder: 'Örn: BMW X5 2019',
      descriptionLabel: 'Açıklama',
      descriptionPlaceholder: 'Ürününüzü açıklayın...',
      priceLabel: 'Fiyat',
      pricePlaceholder: '0',
      images: 'Fotoğraflar',
      imagesDesc: 'En az 1 fotoğraf ekleyin',
      uploadImages: 'Fotoğraf yükle',
      publish: 'Yayınla',
      error: 'Hata',
      required: 'Zorunlu alan',
      success: 'İlan yayınlandı',
      make: 'Marka',
      model: 'Model',
      year: 'Yıl',
      mileage: 'Kilometre',
      fuelType: 'Yakıt Tipi',
      transmission: 'Vites',
      propertyType: 'Emlak Türü',
      rooms: 'Oda Sayısı',
      areaSqm: 'Alan (m²)',
      floor: 'Kat',
      totalFloors: 'Toplam Kat',
      petrol: 'Benzin',
      diesel: 'Dizel',
      hybrid: 'Hibrit',
      electric: 'Elektrik',
      lpg: 'LPG',
      automatic: 'Otomatik',
      manual: 'Manuel',
      apartment: 'Daire',
      house: 'Müstakil Ev',
      commercial: 'Ticari',
      land: 'Arsa',
    },
    ru: {
      title: 'Новое объявление',
      subtitle: 'Заполните информацию о товаре',
      category: 'Категория',
      selectCategory: 'Выберите категорию',
      location: 'Местоположение',
      selectLocation: 'Выберите местоположение',
      titleLabel: 'Заголовок',
      titlePlaceholder: 'Напр: BMW X5 2019',
      descriptionLabel: 'Описание',
      descriptionPlaceholder: 'Опишите ваш товар...',
      priceLabel: 'Цена',
      pricePlaceholder: '0',
      images: 'Фотографии',
      imagesDesc: 'Добавьте минимум 1 фото',
      uploadImages: 'Загрузить фото',
      publish: 'Опубликовать',
      error: 'Ошибка',
      required: 'Обязательное поле',
      success: 'Объявление опубликовано',
      make: 'Марка',
      model: 'Модель',
      year: 'Год',
      mileage: 'Пробег (км)',
      fuelType: 'Тип топлива',
      transmission: 'Коробка передач',
      propertyType: 'Тип недвижимости',
      rooms: 'Комнаты',
      areaSqm: 'Площадь (м²)',
      floor: 'Этаж',
      totalFloors: 'Всего этажей',
      petrol: 'Бензин',
      diesel: 'Дизель',
      hybrid: 'Гибрид',
      electric: 'Электро',
      lpg: 'Газ',
      automatic: 'Автомат',
      manual: 'Механика',
      apartment: 'Квартира',
      house: 'Дом',
      commercial: 'Коммерческая',
      land: 'Земля',
    },
    az: {
      title: 'Yeni Elan',
      subtitle: 'Məhsulunuz haqqında məlumatları doldurun',
      category: 'Kateqoriya',
      selectCategory: 'Kateqoriya seçin',
      location: 'Məkan',
      selectLocation: 'Məkan seçin',
      titleLabel: 'Başlıq',
      titlePlaceholder: 'Məs: BMW X5 2019',
      descriptionLabel: 'Təsvir',
      descriptionPlaceholder: 'Məhsulunuzu təsvir edin...',
      priceLabel: 'Qiymət',
      pricePlaceholder: '0',
      images: 'Şəkillər',
      imagesDesc: 'Minimum 1 şəkil əlavə edin',
      uploadImages: 'Şəkil yüklə',
      publish: 'Dərc et',
      error: 'Xəta',
      required: 'Məcburi sahə',
      success: 'Elan dərc edildi',
      make: 'Marka',
      model: 'Model',
      year: 'İl',
      mileage: 'Yürüş (km)',
      fuelType: 'Yanacaq növü',
      transmission: 'Ötürücü',
      propertyType: 'Əmlak növü',
      rooms: 'Otaq sayı',
      areaSqm: 'Sahə (m²)',
      floor: 'Mərtəbə',
      totalFloors: 'Ümumi mərtəbə',
      petrol: 'Benzin',
      diesel: 'Dizel',
      hybrid: 'Hibrid',
      electric: 'Elektrik',
      lpg: 'Qaz',
      automatic: 'Avtomat',
      manual: 'Mexaniki',
      apartment: 'Mənzil',
      house: 'Ev',
      commercial: 'Kommersiya',
      land: 'Torpaq',
    },
    en: {
      title: 'New Listing',
      subtitle: 'Fill in the details about your product',
      category: 'Category',
      selectCategory: 'Select a category',
      location: 'Location',
      selectLocation: 'Select a location',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. BMW X5 2019',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Describe your product...',
      priceLabel: 'Price',
      pricePlaceholder: '0',
      images: 'Photos',
      imagesDesc: 'Add at least 1 photo',
      uploadImages: 'Upload photos',
      publish: 'Publish',
      error: 'Error',
      required: 'Required field',
      success: 'Listing published',
      make: 'Make',
      model: 'Model',
      year: 'Year',
      mileage: 'Mileage (km)',
      fuelType: 'Fuel Type',
      transmission: 'Transmission',
      propertyType: 'Property Type',
      rooms: 'Rooms',
      areaSqm: 'Area (m²)',
      floor: 'Floor',
      totalFloors: 'Total Floors',
      petrol: 'Petrol',
      diesel: 'Diesel',
      hybrid: 'Hybrid',
      electric: 'Electric',
      lpg: 'LPG',
      automatic: 'Automatic',
      manual: 'Manual',
      apartment: 'Apartment',
      house: 'House',
      commercial: 'Commercial',
      land: 'Land',
    },
    hy: {
      title: 'Nor haytararutyun',
      subtitle: 'Lracrek dzer apranqi masin teghekatyuny',
      category: 'Kategoria',
      selectCategory: 'Entrneq kategoria',
      location: 'Teghakayutyun',
      selectLocation: 'Entrneq teghakayutyun',
      titleLabel: 'Veragir',
      titlePlaceholder: 'Or. BMW X5 2019',
      descriptionLabel: 'Nkaragrutyun',
      descriptionPlaceholder: 'Nkaragreq dzer apranqy...',
      priceLabel: 'Gin',
      pricePlaceholder: '0',
      images: 'Lusankarnery',
      imagesDesc: 'Avelacrek nvazynaguyny 1 lusankar',
      uploadImages: 'Bernel lusankarner',
      publish: 'Hraparakel',
      error: 'Skhalmunk',
      required: 'Partadiry dasht e',
      success: 'Haytararutyuny hraparakvel e',
      make: 'Marka',
      model: 'Model',
      year: 'Tari',
      mileage: 'Vazq (km)',
      fuelType: 'Varveliq',
      transmission: 'Poxancumatup',
      propertyType: 'Guyqi tes',
      rooms: 'Senyak',
      areaSqm: 'Taratsutyun (m²)',
      floor: 'Hark',
      totalFloors: 'Yndhanur hark',
      petrol: 'Benzin',
      diesel: 'Dizel',
      hybrid: 'Hibrid',
      electric: 'Elektrakan',
      lpg: 'Gaz',
      automatic: 'Avtomat',
      manual: 'Mekhanikakan',
      apartment: 'Bnakaran',
      house: 'Tun',
      commercial: 'Arrevtrayin',
      land: 'Hogh',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/post`);
    }
  }, [isAuthenticated, authLoading, router, locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.categoryId || !formData.locationId || !formData.titleKa || !formData.price) {
      setError(text.required);
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        categoryId: formData.categoryId,
        locationId: formData.locationId,
        titleKa: formData.titleKa,
        titleEn: formData.titleEn || undefined,
        descriptionKa: formData.descriptionKa || undefined,
        descriptionEn: formData.descriptionEn || undefined,
        price: parseInt(formData.price),
        currency: formData.currency,
        images: formData.images.length > 0 ? formData.images : ['https://placehold.co/400x300?text=No+Image'],
        // Car fields (only if cars category)
        ...(isCarsCategory && {
          make: formData.make || undefined,
          model: formData.model || undefined,
          year: formData.year ? parseInt(formData.year) : undefined,
          mileage: formData.mileage ? parseInt(formData.mileage) : undefined,
          fuelType: formData.fuelType || undefined,
          transmission: formData.transmission || undefined,
        }),
        // Real estate fields (only if real estate category)
        ...(isRealEstateCategory && {
          propertyType: formData.propertyType || undefined,
          rooms: formData.rooms ? parseInt(formData.rooms) : undefined,
          areaSqm: formData.areaSqm ? parseInt(formData.areaSqm) : undefined,
          floor: formData.floor ? parseInt(formData.floor) : undefined,
          totalFloors: formData.totalFloors ? parseInt(formData.totalFloors) : undefined,
        }),
      };

      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const listing = await response.json();
        router.push(`/${locale}/listings/${listing.slug}`);
      } else {
        const data = await response.json();
        setError(data.error || text.error);
      }
    } catch {
      setError(text.error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryName = (cat: Category): string => {
    return locale === 'en' && cat.nameEn ? cat.nameEn : cat.nameKa;
  };

  const getLocationName = (loc: Location): string => {
    return locale === 'en' && loc.nameEn ? loc.nameEn : loc.nameKa;
  };

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--sage)]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-primary)] transition-colors">
      <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8 lg:py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-2">
              {text.title}
            </h1>
            <p className="text-[var(--text-tertiary)]">{text.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    {text.category} *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: parseInt(e.target.value) })
                    }
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                  >
                    <option value={0}>{text.selectCategory}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getCategoryName(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    {text.location} *
                  </label>
                  <select
                    value={formData.locationId}
                    onChange={(e) =>
                      setFormData({ ...formData, locationId: parseInt(e.target.value) })
                    }
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                  >
                    <option value={0}>{text.selectLocation}</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {getLocationName(loc)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6 space-y-4">
              <Input
                label={`${text.titleLabel} *`}
                value={formData.titleKa}
                onChange={(e) => setFormData({ ...formData, titleKa: e.target.value })}
                placeholder={text.titlePlaceholder}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  {text.descriptionLabel}
                </label>
                <textarea
                  value={formData.descriptionKa}
                  onChange={(e) =>
                    setFormData({ ...formData, descriptionKa: e.target.value })
                  }
                  placeholder={text.descriptionPlaceholder}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={`${text.priceLabel} *`}
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder={text.pricePlaceholder}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                  >
                    <option value="GEL">GEL ₾</option>
                    <option value="TRY">TRY ₺</option>
                    <option value="AZN">AZN ₼</option>
                    <option value="AMD">AMD ֏</option>
                    <option value="USD">USD $</option>
                    <option value="EUR">EUR €</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Car-specific fields */}
            {isCarsCategory && (
              <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6 space-y-4">
                <h3 className="font-semibold text-[var(--text-primary)] mb-4">
                  {locale === 'ka' ? 'ავტომობილის მონაცემები' : locale === 'tr' ? 'Araç Bilgileri' : locale === 'ru' ? 'Данные автомобиля' : 'Vehicle Details'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <Input
                    label={text.make}
                    value={formData.make}
                    onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                    placeholder="BMW, Mercedes..."
                  />
                  <Input
                    label={text.model}
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="X5, E-Class..."
                  />
                  <Input
                    label={text.year}
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="2020"
                  />
                  <Input
                    label={text.mileage}
                    type="number"
                    value={formData.mileage}
                    onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                    placeholder="50000"
                  />
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      {text.fuelType}
                    </label>
                    <select
                      value={formData.fuelType}
                      onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                    >
                      <option value="">--</option>
                      <option value="petrol">{text.petrol}</option>
                      <option value="diesel">{text.diesel}</option>
                      <option value="hybrid">{text.hybrid}</option>
                      <option value="electric">{text.electric}</option>
                      <option value="lpg">{text.lpg}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      {text.transmission}
                    </label>
                    <select
                      value={formData.transmission}
                      onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                    >
                      <option value="">--</option>
                      <option value="automatic">{text.automatic}</option>
                      <option value="manual">{text.manual}</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Real estate-specific fields */}
            {isRealEstateCategory && (
              <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6 space-y-4">
                <h3 className="font-semibold text-[var(--text-primary)] mb-4">
                  {locale === 'ka' ? 'უძრავი ქონების მონაცემები' : locale === 'tr' ? 'Emlak Bilgileri' : locale === 'ru' ? 'Данные недвижимости' : 'Property Details'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      {text.propertyType}
                    </label>
                    <select
                      value={formData.propertyType}
                      onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                      className="w-full h-12 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--sage)]"
                    >
                      <option value="">--</option>
                      <option value="apartment">{text.apartment}</option>
                      <option value="house">{text.house}</option>
                      <option value="commercial">{text.commercial}</option>
                      <option value="land">{text.land}</option>
                    </select>
                  </div>
                  <Input
                    label={text.rooms}
                    type="number"
                    value={formData.rooms}
                    onChange={(e) => setFormData({ ...formData, rooms: e.target.value })}
                    placeholder="3"
                  />
                  <Input
                    label={text.areaSqm}
                    type="number"
                    value={formData.areaSqm}
                    onChange={(e) => setFormData({ ...formData, areaSqm: e.target.value })}
                    placeholder="85"
                  />
                  <Input
                    label={text.floor}
                    type="number"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    placeholder="5"
                  />
                  <Input
                    label={text.totalFloors}
                    type="number"
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                    placeholder="12"
                  />
                </div>
              </div>
            )}

            <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6">
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                {text.images}
              </label>
              <p className="text-sm text-[var(--text-tertiary)] mb-4">{text.imagesDesc}</p>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-[var(--bg-tertiary)]">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          images: formData.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <label className="aspect-square rounded-xl border-2 border-dashed border-[var(--border-primary)] flex flex-col items-center justify-center cursor-pointer hover:border-[var(--sage)] transition-colors">
                  <PhotoIcon className="w-8 h-8 text-[var(--text-tertiary)]" />
                  <span className="text-xs text-[var(--text-tertiary)] mt-1">
                    {text.uploadImages}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      const urls = files.map((f) => URL.createObjectURL(f));
                      setFormData({ ...formData, images: [...formData.images, ...urls] });
                    }}
                  />
                </label>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <Button type="submit" fullWidth isLoading={isLoading}>
              {text.publish}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
