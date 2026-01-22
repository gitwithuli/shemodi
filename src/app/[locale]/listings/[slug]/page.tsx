'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HeartIcon,
  ShareIcon,
  PhoneIcon,
  ChatBubbleLeftIcon,
  MapPinIcon,
  CalendarIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
  LockClosedIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { cn, formatPrice, timeAgo } from '@/lib/utils';
import { Button, PromotedBadge, VerifiedBadge } from '@/components/ui';
import { ListingGrid } from '@/components/listings/ListingGrid';
import { sampleListings } from '@/lib/sample-data';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/contexts/FavoritesContext';

interface ListingPageProps {
  params: { locale: string; slug: string };
}

interface ListingData {
  id: string;
  slug: string;
  titleKa: string;
  titleTr?: string;
  titleRu?: string;
  titleAz?: string;
  titleEn?: string;
  titleHy?: string;
  descriptionKa?: string;
  descriptionTr?: string;
  descriptionRu?: string;
  descriptionAz?: string;
  descriptionEn?: string;
  descriptionHy?: string;
  price: number;
  currency: string;
  status: string;
  images: string[];
  thumbnail?: string;
  make?: string;
  model?: string;
  year?: number;
  mileage?: number;
  fuelType?: string;
  transmission?: string;
  propertyType?: string;
  rooms?: number;
  areaSqm?: number;
  floor?: number;
  totalFloors?: number;
  viewsCount: number;
  favoritesCount: number;
  promotedUntil?: string;
  createdAt: string;
  userId: string;
  categorySlug?: string;
  categoryNameKa?: string;
  categoryNameEn?: string;
  locationSlug?: string;
  locationNameKa?: string;
  locationNameEn?: string;
  sellerName?: string;
  sellerImage?: string;
  sellerVerified?: boolean;
  sellerType?: string;
}

type PhoneStatus = 'idle' | 'loading' | 'login_required' | 'verification_required' | 'no_phone' | 'visible';

export default function ListingPage({ params }: ListingPageProps) {
  const { locale, slug } = params;
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  const [listing, setListing] = useState<ListingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [phoneStatus, setPhoneStatus] = useState<PhoneStatus>('idle');
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [isMessaging, setIsMessaging] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [showMessageModal, setShowMessageModal] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [slug]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setListing(data);
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowPhone = async () => {
    if (!isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/listings/${slug}`);
      return;
    }

    setPhoneStatus('loading');

    try {
      const response = await fetch(`/api/listings/${slug}/phone`);
      const data = await response.json();

      if (response.ok) {
        setPhoneNumber(data.phone);
        setPhoneStatus('visible');
      } else if (data.error === 'login_required') {
        setPhoneStatus('login_required');
      } else if (data.error === 'verification_required') {
        setPhoneStatus('verification_required');
      } else if (data.error === 'no_phone') {
        setPhoneStatus('no_phone');
      }
    } catch {
      setPhoneStatus('idle');
    }
  };

  const handleFavoriteClick = () => {
    if (!listing) return;
    if (isFavorite(listing.id)) {
      removeFavorite(listing.id);
    } else {
      addFavorite(listing.id);
    }
  };

  const handleMessageClick = () => {
    if (!isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/listings/${slug}`);
      return;
    }
    if (!listing) return;
    if (listing.userId === user?.id) return;
    setShowMessageModal(true);
  };

  const handleSendMessage = async () => {
    if (!listing || !messageInput.trim()) return;

    setIsMessaging(true);
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: listing.id,
          message: messageInput.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setShowMessageModal(false);
        setMessageInput('');
        router.push(`/${locale}/messages/${data.conversationId}`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsMessaging(false);
    }
  };

  const fallbackListing = sampleListings.find((l) => l.slug === slug) || sampleListings[0];
  const displayListing = listing || fallbackListing;
  const isFavorited = listing ? isFavorite(listing.id) : false;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--cream)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--ink)]" />
      </div>
    );
  }

  const phoneText = {
    ka: {
      showPhone: 'ტელეფონის ნახვა',
      loginRequired: 'შედით ტელეფონის სანახავად',
      verifyRequired: 'გაიარეთ ვერიფიკაცია',
      noPhone: 'ტელეფონი არ არის მითითებული',
      call: 'დარეკვა',
    },
    tr: {
      showPhone: 'Telefonu Göster',
      loginRequired: 'Telefonu görmek için giriş yapın',
      verifyRequired: 'Telefonu görmek için doğrulama yapın',
      noPhone: 'Telefon belirtilmemiş',
      call: 'Ara',
    },
    ru: {
      showPhone: 'Показать телефон',
      loginRequired: 'Войдите чтобы увидеть телефон',
      verifyRequired: 'Пройдите верификацию',
      noPhone: 'Телефон не указан',
      call: 'Позвонить',
    },
    az: {
      showPhone: 'Telefonu Göstər',
      loginRequired: 'Telefonu görmək üçün daxil olun',
      verifyRequired: 'Doğrulama keçin',
      noPhone: 'Telefon göstərilməyib',
      call: 'Zəng et',
    },
    en: {
      showPhone: 'Show Phone',
      loginRequired: 'Login to see phone',
      verifyRequired: 'Verify to see phone',
      noPhone: 'No phone provided',
      call: 'Call',
    },
    hy: {
      showPhone: 'Tsuyts tal herakhosaharmary',
      loginRequired: 'Mutq gortseq herakhosahamary tesneloo hamar',
      verifyRequired: 'Stugeq herakhosaharmary tesneloo hamar',
      noPhone: 'Herakhosahamary nshvats che',
      call: 'Zangaharel',
    },
  };

  const pt = phoneText[locale as keyof typeof phoneText] || phoneText.ka;

  const title =
    locale === 'tr'
      ? displayListing.titleTr || displayListing.titleKa
      : locale === 'az'
      ? displayListing.titleAz || displayListing.titleKa
      : locale === 'hy'
      ? displayListing.titleHy || displayListing.titleKa
      : locale === 'en'
      ? displayListing.titleEn || displayListing.titleKa
      : displayListing.titleKa;

  const description =
    locale === 'tr'
      ? displayListing.descriptionTr || displayListing.descriptionKa
      : locale === 'az'
      ? displayListing.descriptionAz || displayListing.descriptionKa
      : locale === 'hy'
      ? displayListing.descriptionHy || displayListing.descriptionKa
      : locale === 'en'
      ? displayListing.descriptionEn || displayListing.descriptionKa
      : displayListing.descriptionKa;

  const images = displayListing.images || [];
  const promotedUntilTime = displayListing.promotedUntil
    ? (typeof displayListing.promotedUntil === 'string' ? new Date(displayListing.promotedUntil).getTime() : displayListing.promotedUntil)
    : null;
  const isPromoted = promotedUntilTime && promotedUntilTime > Date.now();

  const similarListings = sampleListings
    .filter((l) => l.categorySlug === displayListing.categorySlug && l.id !== displayListing.id)
    .slice(0, 4);

  const locationName = ('locationNameKa' in displayListing && displayListing.locationNameKa)
    || ('locationNameEn' in displayListing && displayListing.locationNameEn)
    || ('locationName' in displayListing && displayListing.locationName)
    || '';

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const specs = getSpecifications(displayListing, locale);

  return (
    <div className="min-h-screen bg-[var(--cream)]">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center gap-2 text-sm text-[var(--mist)]">
            <li>
              <Link href={`/${locale}`} className="hover:text-[var(--ink)]">
                {locale === 'az' ? 'Ana səhifə' : locale === 'hy' ? 'Glkhavor' : locale === 'en' ? 'Home' : 'Ana Sayfa'}
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link
                href={`/${locale}/search?category=${displayListing.categorySlug}`}
                className="hover:text-[var(--ink)]"
              >
                {getCategoryName(displayListing.categorySlug || '', locale)}
              </Link>
            </li>
            <li>/</li>
            <li className="text-[var(--charcoal)] truncate max-w-[200px]">{title}</li>
          </ol>
        </nav>

        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image gallery */}
            <div className="bg-white rounded-xl border-2 border-[var(--stone)] overflow-hidden">
              <div
                className="relative aspect-[4/3] bg-[var(--cream)] cursor-pointer"
                onClick={() => setIsGalleryOpen(true)}
              >
                {images[currentImageIndex] && (
                  <Image
                    src={images[currentImageIndex]}
                    alt={title || 'Listing'}
                    fill
                    className="object-cover"
                    priority
                  />
                )}

                {/* Navigation arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                    >
                      <ChevronLeftIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                    >
                      <ChevronRightIcon className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {isPromoted && <PromotedBadge />}
                </div>

                {/* Image counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-lg bg-black/60 text-white text-sm font-medium">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                )}
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto smooth-scroll">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={cn(
                        'relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden',
                        'border-2 transition-colors',
                        idx === currentImageIndex
                          ? 'border-[var(--ink)]'
                          : 'border-transparent hover:border-[var(--mist)]'
                      )}
                    >
                      <Image src={img} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & price - mobile */}
            <div className="lg:hidden bg-white rounded-xl border-2 border-[var(--stone)] p-4">
              <div className="price-display text-3xl text-[var(--ink)] mb-2">
                {formatPrice(displayListing.price, displayListing.currency)}
              </div>
              <h1 className="text-xl font-bold text-[var(--charcoal)]">{title}</h1>
              <div className="flex items-center gap-4 mt-3 text-sm text-[var(--mist)]">
                <div className="flex items-center gap-1">
                  <MapPinIcon className="w-4 h-4" />
                  {locationName}
                </div>
                <div className="flex items-center gap-1">
                  <CalendarIcon className="w-4 h-4" />
                  {timeAgo(new Date(displayListing.createdAt))}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl border-2 border-[var(--stone)] p-6">
              <h2 className="text-lg font-bold text-[var(--ink)] mb-4">
                {locale === 'az' ? 'Təsvir' : locale === 'hy' ? 'Nkaragrutyun' : locale === 'en' ? 'Description' : 'Açıklama'}
              </h2>
              <p className="text-[var(--charcoal)] whitespace-pre-line">{description}</p>
            </div>

            {/* Specifications */}
            {specs.length > 0 && (
              <div className="bg-white rounded-xl border-2 border-[var(--stone)] p-6">
                <h2 className="text-lg font-bold text-[var(--ink)] mb-4">
                  {locale === 'az' ? 'Xüsusiyyətlər' : locale === 'hy' ? 'Bnuytneri' : locale === 'en' ? 'Specifications' : 'Özellikler'}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {specs.map((spec, idx) => (
                    <div key={idx} className="flex justify-between py-2 border-b border-[var(--stone)] last:border-0">
                      <span className="text-[var(--mist)]">{spec.label}</span>
                      <span className="font-medium text-[var(--charcoal)]">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location map placeholder */}
            <div className="bg-white rounded-xl border-2 border-[var(--stone)] p-6">
              <h2 className="text-lg font-bold text-[var(--ink)] mb-4">
                {locale === 'az' ? 'Yer' : locale === 'hy' ? 'Teghadrq' : locale === 'en' ? 'Location' : 'Konum'}
              </h2>
              <div className="aspect-video bg-[var(--cream)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPinIcon className="w-12 h-12 text-[var(--mist)] mx-auto mb-2" />
                  <p className="text-[var(--mist)]">{locationName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price card - desktop */}
            <div className="hidden lg:block bg-white rounded-xl border-2 border-[var(--stone)] p-6 sticky top-24">
              <div className="price-display text-3xl text-[var(--ink)] mb-2">
                {formatPrice(displayListing.price, displayListing.currency)}
              </div>
              <h1 className="text-xl font-bold text-[var(--charcoal)] mb-4">{title}</h1>

              <div className="flex items-center gap-4 text-sm text-[var(--mist)] mb-6">
                <div className="flex items-center gap-1">
                  <MapPinIcon className="w-4 h-4" />
                  {locationName}
                </div>
                <div className="flex items-center gap-1">
                  <EyeIcon className="w-4 h-4" />
                  {displayListing.viewsCount || 0}
                </div>
              </div>

              {/* Action buttons */}
              <div className="space-y-3">
                {phoneStatus === 'visible' && phoneNumber ? (
                  <a
                    href={`tel:${phoneNumber}`}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[var(--sage)] text-white font-semibold rounded-xl hover:bg-[var(--sage)]/90 transition-colors"
                  >
                    <PhoneIcon className="w-5 h-5" />
                    {phoneNumber}
                  </a>
                ) : phoneStatus === 'verification_required' ? (
                  <Link
                    href={`/${locale}/verify`}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors"
                  >
                    <ShieldCheckIcon className="w-5 h-5" />
                    {pt.verifyRequired}
                  </Link>
                ) : phoneStatus === 'no_phone' ? (
                  <div className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-500 font-semibold rounded-xl">
                    <PhoneIcon className="w-5 h-5" />
                    {pt.noPhone}
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    size="lg"
                    leftIcon={phoneStatus === 'loading' ? undefined : (isAuthenticated ? <PhoneIcon className="w-5 h-5" /> : <LockClosedIcon className="w-5 h-5" />)}
                    onClick={handleShowPhone}
                    isLoading={phoneStatus === 'loading'}
                  >
                    {isAuthenticated ? pt.showPhone : pt.loginRequired}
                  </Button>
                )}
                {listing?.userId !== user?.id && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    size="lg"
                    leftIcon={<ChatBubbleLeftIcon className="w-5 h-5" />}
                    onClick={handleMessageClick}
                  >
                    {locale === 'az' ? 'Mesaj' : locale === 'hy' ? 'Gryal' : locale === 'en' ? 'Message' : 'Mesaj'}
                  </Button>
                )}
              </div>

              {/* Quick actions */}
              <div className="flex items-center justify-center gap-4 mt-6 pt-6 border-t border-[var(--stone)]">
                <button
                  onClick={handleFavoriteClick}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                    isFavorited
                      ? 'text-[var(--terracotta)] bg-[var(--terracotta)]/10'
                      : 'text-[var(--mist)] hover:bg-[var(--cream)]'
                  )}
                >
                  {isFavorited ? (
                    <HeartSolidIcon className="w-5 h-5" />
                  ) : (
                    <HeartIcon className="w-5 h-5" />
                  )}
                  <span className="text-sm font-medium">
                    {locale === 'az' ? 'Saxla' : locale === 'hy' ? 'Pahel' : locale === 'en' ? 'Save' : 'Kaydet'}
                  </span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-[var(--mist)] hover:bg-[var(--cream)] transition-colors">
                  <ShareIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">
                    {locale === 'az' ? 'Paylaş' : locale === 'hy' ? 'Kisekel' : locale === 'en' ? 'Share' : 'Paylaş'}
                  </span>
                </button>
              </div>
            </div>

            {/* Seller info */}
            <div className="bg-white rounded-xl border-2 border-[var(--stone)] p-6">
              <h3 className="text-lg font-bold text-[var(--ink)] mb-4">
                {locale === 'az' ? 'Satıcı' : locale === 'hy' ? 'Vacharogh' : locale === 'en' ? 'Seller' : 'Satıcı'}
              </h3>
              <div className="flex items-center gap-4">
                {listing?.sellerImage ? (
                  <Image
                    src={listing.sellerImage}
                    alt={listing.sellerName || ''}
                    width={56}
                    height={56}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[var(--cream)] flex items-center justify-center">
                    <span className="text-xl font-bold text-[var(--ink)]">
                      {(listing?.sellerName || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--charcoal)]">
                      {listing?.sellerName || (locale === 'az' ? 'İstifadəçi' : locale === 'hy' ? 'Ogtagortsogh' : locale === 'en' ? 'User' : 'Kullanıcı')}
                    </span>
                    {listing?.sellerVerified && <VerifiedBadge />}
                  </div>
                  <p className="text-sm text-[var(--mist)]">
                    {listing?.sellerType === 'dealer'
                      ? (locale === 'az' ? 'Diler' : locale === 'hy' ? 'Diler' : locale === 'en' ? 'Dealer' : 'Bayi')
                      : (locale === 'az' ? 'Şəxsi' : locale === 'hy' ? 'Andznamb' : locale === 'en' ? 'Individual' : 'Bireysel')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar listings */}
        {similarListings.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-[var(--ink)] mb-6">
              {locale === 'az'
                ? 'Oxşar elanlar'
                : locale === 'hy'
                ? 'Nman haytararutyunner'
                : locale === 'en'
                ? 'Similar Listings'
                : 'Benzer İlanlar'}
            </h2>
            <ListingGrid listings={similarListings} locale={locale} columns={4} />
          </section>
        )}
      </div>

      {/* Mobile bottom bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[var(--stone)] p-4 z-30">
        <div className="flex gap-3">
          {phoneStatus === 'visible' && phoneNumber ? (
            <a
              href={`tel:${phoneNumber}`}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[var(--sage)] text-white font-semibold rounded-xl"
            >
              <PhoneIcon className="w-5 h-5" />
              {phoneNumber}
            </a>
          ) : phoneStatus === 'verification_required' ? (
            <Link
              href={`/${locale}/verify`}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-amber-500 text-white font-semibold rounded-xl"
            >
              <ShieldCheckIcon className="w-5 h-5" />
              {pt.verifyRequired}
            </Link>
          ) : (
            <Button
              className="flex-1"
              leftIcon={phoneStatus === 'loading' ? undefined : <PhoneIcon className="w-5 h-5" />}
              onClick={handleShowPhone}
              isLoading={phoneStatus === 'loading'}
            >
              {isAuthenticated ? pt.showPhone : pt.loginRequired}
            </Button>
          )}
          {listing?.userId !== user?.id && (
            <Button
              variant="secondary"
              className="flex-1"
              leftIcon={<ChatBubbleLeftIcon className="w-5 h-5" />}
              onClick={handleMessageClick}
            >
              {locale === 'az' ? 'Mesaj' : locale === 'hy' ? 'Gryal' : locale === 'en' ? 'Message' : 'Mesaj'}
            </Button>
          )}
          <button
            onClick={handleFavoriteClick}
            className={cn(
              'w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-colors',
              isFavorited
                ? 'border-[var(--terracotta)] bg-[var(--terracotta)]/10 text-[var(--terracotta)]'
                : 'border-[var(--stone)] text-[var(--mist)]'
            )}
          >
            {isFavorited ? (
              <HeartSolidIcon className="w-6 h-6" />
            ) : (
              <HeartIcon className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen gallery modal */}
      <AnimatePresence>
        {isGalleryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          >
            <button
              onClick={() => setIsGalleryOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>

            {images[currentImageIndex] && (
              <Image
                src={images[currentImageIndex]}
                alt={title || 'Listing'}
                fill
                className="object-contain"
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronRightIcon className="w-6 h-6" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-black/60 text-white text-sm">
              {currentImageIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message modal */}
      <AnimatePresence>
        {showMessageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowMessageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-[var(--ink)] mb-4">
                {locale === 'az' ? 'Mesaj göndər' : locale === 'hy' ? 'Ugharkel haghordagrutyun' : locale === 'en' ? 'Send Message' : 'Mesaj Gönder'}
              </h3>
              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={locale === 'az' ? 'Mesajınızı yazın...' : locale === 'hy' ? 'Grek dzer haghordagrutyny...' : locale === 'en' ? 'Write your message...' : 'Mesajınızı yazın...'}
                className="w-full h-32 px-4 py-3 rounded-xl border-2 border-[var(--stone)] focus:border-[var(--ink)] outline-none resize-none"
              />
              <div className="flex gap-3 mt-4">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowMessageModal(false)}
                >
                  {locale === 'az' ? 'Ləğv et' : locale === 'hy' ? 'Chbbekil' : locale === 'en' ? 'Cancel' : 'İptal'}
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleSendMessage}
                  isLoading={isMessaging}
                  disabled={!messageInput.trim()}
                >
                  {locale === 'az' ? 'Göndər' : locale === 'hy' ? 'Ugharkel' : locale === 'en' ? 'Send' : 'Gönder'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getCategoryName(slug: string, locale: string): string {
  const names: Record<string, { tr: string; az: string; hy: string; en: string }> = {
    cars: { tr: 'Araçlar', az: 'Avtomobillər', hy: 'Avtomekhenaner', en: 'Cars' },
    'real-estate': { tr: 'Emlak', az: 'Daşınmaz əmlak', hy: 'Ansharj guyq', en: 'Real Estate' },
    electronics: { tr: 'Elektronik', az: 'Elektronika', hy: 'Elektronika', en: 'Electronics' },
    furniture: { tr: 'Mobilya', az: 'Mebel', hy: 'Kahuyq', en: 'Furniture' },
  };

  const name = names[slug];
  if (!name) return slug;

  return locale === 'az' ? name.az : locale === 'hy' ? name.hy : locale === 'en' ? name.en : name.tr;
}

interface SpecsListing {
  make?: string | null;
  model?: string | null;
  year?: number | null;
  mileage?: number | null;
  fuelType?: string | null;
  transmission?: string | null;
  propertyType?: string | null;
  rooms?: number | null;
  areaSqm?: number | null;
}

function getSpecifications(
  listing: SpecsListing,
  locale: string
): { label: string; value: string }[] {
  const specs: { label: string; value: string }[] = [];

  if (listing.make) {
    specs.push({
      label: locale === 'az' ? 'Marka' : locale === 'hy' ? 'Marka' : locale === 'en' ? 'Make' : 'Marka',
      value: listing.make,
    });
  }
  if (listing.model) {
    specs.push({
      label: locale === 'az' ? 'Model' : locale === 'hy' ? 'Model' : locale === 'en' ? 'Model' : 'Model',
      value: listing.model,
    });
  }
  if (listing.year) {
    specs.push({
      label: locale === 'az' ? 'İl' : locale === 'hy' ? 'Tari' : locale === 'en' ? 'Year' : 'Yıl',
      value: listing.year.toString(),
    });
  }
  if (listing.mileage) {
    specs.push({
      label: locale === 'az' ? 'Yürüş' : locale === 'hy' ? 'Vaz' : locale === 'en' ? 'Mileage' : 'Kilometre',
      value: `${listing.mileage.toLocaleString()} km`,
    });
  }
  if (listing.fuelType) {
    specs.push({
      label: locale === 'az' ? 'Yanacaq' : locale === 'hy' ? 'Varak' : locale === 'en' ? 'Fuel' : 'Yakıt',
      value: getFuelTypeName(listing.fuelType, locale),
    });
  }
  if (listing.transmission) {
    specs.push({
      label: locale === 'az' ? 'Sürətlər qutusu' : locale === 'hy' ? 'Pahanjarq' : locale === 'en' ? 'Transmission' : 'Vites',
      value: getTransmissionName(listing.transmission, locale),
    });
  }
  if (listing.propertyType) {
    specs.push({
      label: locale === 'az' ? 'Növ' : locale === 'hy' ? 'Tes' : locale === 'en' ? 'Type' : 'Tip',
      value: getPropertyTypeName(listing.propertyType, locale),
    });
  }
  if (listing.rooms) {
    specs.push({
      label: locale === 'az' ? 'Otaqlar' : locale === 'hy' ? 'Senyakner' : locale === 'en' ? 'Rooms' : 'Oda',
      value: listing.rooms.toString(),
    });
  }
  if (listing.areaSqm) {
    specs.push({
      label: locale === 'az' ? 'Sahə' : locale === 'hy' ? 'Taratsk' : locale === 'en' ? 'Area' : 'Alan',
      value: `${listing.areaSqm} m²`,
    });
  }

  return specs;
}

function getFuelTypeName(type: string, locale: string): string {
  const names: Record<string, { tr: string; az: string; hy: string; en: string }> = {
    petrol: { tr: 'Benzin', az: 'Benzin', hy: 'Benzin', en: 'Petrol' },
    diesel: { tr: 'Dizel', az: 'Dizel', hy: 'Dizel', en: 'Diesel' },
    hybrid: { tr: 'Hibrit', az: 'Hibrid', hy: 'Hibrid', en: 'Hybrid' },
    electric: { tr: 'Elektrik', az: 'Elektrik', hy: 'Elektro', en: 'Electric' },
    gas: { tr: 'LPG', az: 'Qaz', hy: 'Gaz', en: 'Gas' },
  };

  const name = names[type];
  if (!name) return type;

  return locale === 'az' ? name.az : locale === 'hy' ? name.hy : locale === 'en' ? name.en : name.tr;
}

function getTransmissionName(type: string, locale: string): string {
  const names: Record<string, { tr: string; az: string; hy: string; en: string }> = {
    automatic: { tr: 'Otomatik', az: 'Avtomat', hy: 'Avtomatik', en: 'Automatic' },
    manual: { tr: 'Manuel', az: 'Mexaniki', hy: 'Mekanik', en: 'Manual' },
    tiptronic: { tr: 'Tiptronic', az: 'Tiptronik', hy: 'Tiptronik', en: 'Tiptronic' },
  };

  const name = names[type];
  if (!name) return type;

  return locale === 'az' ? name.az : locale === 'hy' ? name.hy : locale === 'en' ? name.en : name.tr;
}

function getPropertyTypeName(type: string, locale: string): string {
  const names: Record<string, { tr: string; az: string; hy: string; en: string }> = {
    apartment: { tr: 'Daire', az: 'Mənzil', hy: 'Bnakaran', en: 'Apartment' },
    house: { tr: 'Ev', az: 'Ev', hy: 'Tun', en: 'House' },
    commercial: { tr: 'Ticari', az: 'Kommersiya', hy: 'Artserakan', en: 'Commercial' },
    land: { tr: 'Arsa', az: 'Torpaq', hy: 'Hogh', en: 'Land' },
  };

  const name = names[type];
  if (!name) return type;

  return locale === 'az' ? name.az : locale === 'hy' ? name.hy : locale === 'en' ? name.en : name.tr;
}
