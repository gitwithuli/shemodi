'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog, Transition } from '@headlessui/react';
import { motion } from 'framer-motion';
import {
  XMarkIcon,
  HomeIcon,
  TruckIcon,
  HeartIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  PlusCircleIcon,
  GlobeAltIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useTheme } from '@/contexts/ThemeContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  locale: string;
}

const menuItems = [
  { href: '/', icon: HomeIcon, labelKa: 'მთავარი', labelTr: 'Ana Sayfa', labelRu: 'Главная', labelAz: 'Ana səhifə', labelEn: 'Home', labelHy: 'Glkhavor' },
  { href: '/search', icon: TruckIcon, labelKa: 'მანქანები', labelTr: 'Araçlar', labelRu: 'Автомобили', labelAz: 'Avtomobillər', labelEn: 'Cars', labelHy: 'Avtomekhenaner' },
];

const userItems = [
  { href: '/favorites', icon: HeartIcon, labelKa: 'ფავორიტები', labelTr: 'Favoriler', labelRu: 'Избранное', labelAz: 'Sevimlilər', labelEn: 'Favorites', labelHy: 'Nakhyntrats' },
  { href: '/profile', icon: UserCircleIcon, labelKa: 'პროფილი', labelTr: 'Profil', labelRu: 'Профиль', labelAz: 'Profil', labelEn: 'Profile', labelHy: 'Anvanaparegits' },
];

const languages = [
  { code: 'ka', label: 'ქართული', flag: '🇬🇪' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'az', label: 'Azərbaycan', flag: '🇦🇿' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hy', label: 'Հայdelays', flag: '🇦🇲' },
];

export function MobileNav({ isOpen, onClose, locale }: MobileNavProps) {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('ge-market-user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        // Invalid JSON
      }
    }
  }, [isOpen]);

  const handleLogout = () => {
    localStorage.removeItem('ge-market-user');
    setUser(null);
    onClose();
  };

  const getLabel = (item: { labelKa: string; labelTr: string; labelRu: string; labelAz: string; labelEn: string; labelHy: string }) => {
    switch (locale) {
      case 'tr': return item.labelTr;
      case 'ru': return item.labelRu;
      case 'az': return item.labelAz;
      case 'en': return item.labelEn;
      case 'hy': return item.labelHy;
      default: return item.labelKa;
    }
  };

  const t = {
    ka: { menu: 'მენიუ', postAd: 'დამატება', categories: 'კატეგორიები', account: 'ანგარიში', language: 'ენა', logout: 'გასვლა', login: 'შესვლა', theme: 'თემა', light: 'ნათელი', dark: 'მუქი' },
    tr: { menu: 'Menü', postAd: 'İlan Ver', categories: 'Kategoriler', account: 'Hesap', language: 'Dil', logout: 'Çıkış', login: 'Giriş', theme: 'Tema', light: 'Açık', dark: 'Koyu' },
    ru: { menu: 'Меню', postAd: 'Подать', categories: 'Категории', account: 'Аккаунт', language: 'Язык', logout: 'Выйти', login: 'Войти', theme: 'Тема', light: 'Светлая', dark: 'Темная' },
    az: { menu: 'Menyu', postAd: 'Elan ver', categories: 'Kateqoriyalar', account: 'Hesab', language: 'Dil', logout: 'Çıxış', login: 'Giriş', theme: 'Tema', light: 'Açıq', dark: 'Tünd' },
    en: { menu: 'Menu', postAd: 'Post Ad', categories: 'Categories', account: 'Account', language: 'Language', logout: 'Logout', login: 'Sign In', theme: 'Theme', light: 'Light', dark: 'Dark' },
    hy: { menu: 'Tsankarank', postAd: 'Teghakayel', categories: 'Kategoriyaner', account: 'Hashiv', language: 'Lezu', logout: 'Elq', login: 'Mutq', theme: 'Tema', light: 'Lusavor', dark: 'Mut' },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="translate-x-full"
          enterTo="translate-x-0"
          leave="ease-in duration-200"
          leaveFrom="translate-x-0"
          leaveTo="translate-x-full"
        >
          <Dialog.Panel className="fixed inset-y-0 right-0 w-full max-w-sm bg-[var(--bg-primary)] shadow-2xl flex flex-col transition-colors">
            {/* Header */}
            <div className="h-20 px-6 flex items-center justify-between border-b border-[var(--border-primary)]">
              <Dialog.Title className="font-bold text-xl text-[var(--text-primary)]">
                {text.menu}
              </Dialog.Title>
              <button
                onClick={onClose}
                className="p-2 -mr-2 rounded-full hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {/* User info or login */}
              <div className="p-6 border-b border-[var(--border-primary)]">
                {user ? (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[var(--sage)] flex items-center justify-center">
                      <span className="text-white text-lg font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{user.name}</p>
                      <p className="text-sm text-[var(--text-tertiary)]">{user.email}</p>
                    </div>
                  </div>
                ) : (
                  <Link href={`/${locale}/login`} onClick={onClose}>
                    <Button fullWidth variant="outline">
                      <UserCircleIcon className="w-5 h-5" />
                      <span className="ml-2">{text.login}</span>
                    </Button>
                  </Link>
                )}
              </div>

              {/* Post ad CTA */}
              <div className="p-6 border-b border-[var(--border-primary)]">
                <Link href={`/${locale}/post`} onClick={onClose}>
                  <Button fullWidth leftIcon={<PlusCircleIcon className="w-5 h-5" />}>
                    {text.postAd}
                  </Button>
                </Link>
              </div>

              {/* Main navigation */}
              <nav className="p-4">
                <div className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-3 py-2">
                  {text.categories}
                </div>
                {menuItems.map((item, index) => {
                  const Icon = item.icon;
                  const href = item.href === '/' ? `/${locale}` : `/${locale}${item.href}`;

                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={href}
                        onClick={onClose}
                        className={cn(
                          'flex items-center gap-3 px-3 py-3.5 rounded-xl',
                          'text-[var(--text-secondary)] font-medium',
                          'hover:bg-[var(--bg-tertiary)] transition-colors'
                        )}
                      >
                        <Icon className="w-5 h-5 text-[var(--text-tertiary)]" />
                        {getLabel(item)}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* User navigation */}
              <nav className="p-4 border-t border-[var(--border-primary)]">
                <div className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-3 py-2">
                  {text.account}
                </div>
                {userItems.map((item, index) => {
                  const Icon = item.icon;
                  const isFavorites = item.href === '/favorites';

                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + index * 0.05 }}
                    >
                      <Link
                        href={`/${locale}${item.href}`}
                        onClick={onClose}
                        className={cn(
                          'flex items-center justify-between px-3 py-3.5 rounded-xl',
                          'text-[var(--text-secondary)] font-medium',
                          'hover:bg-[var(--bg-tertiary)] transition-colors'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5 text-[var(--text-tertiary)]" />
                          {getLabel(item)}
                        </div>
                        {isFavorites && favorites.length > 0 && (
                          <span className="px-2 py-0.5 bg-[var(--sage)] text-white text-xs font-semibold rounded-full">
                            {favorites.length}
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Theme toggle */}
              <div className="p-6 border-t border-[var(--border-primary)]">
                <div className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3 flex items-center gap-2">
                  {theme === 'dark' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
                  {text.theme}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { if (theme === 'dark') toggleTheme(); }}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border',
                      'text-sm font-medium transition-all',
                      theme === 'light'
                        ? 'border-[var(--sage)] bg-[var(--sage)]/5 text-[var(--sage)]'
                        : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--border-secondary)]'
                    )}
                  >
                    <SunIcon className="w-4 h-4" />
                    {text.light}
                  </button>
                  <button
                    onClick={() => { if (theme === 'light') toggleTheme(); }}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border',
                      'text-sm font-medium transition-all',
                      theme === 'dark'
                        ? 'border-[var(--sage)] bg-[var(--sage)]/5 text-[var(--sage)]'
                        : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--border-secondary)]'
                    )}
                  >
                    <MoonIcon className="w-4 h-4" />
                    {text.dark}
                  </button>
                </div>
              </div>

              {/* Language switcher */}
              <div className="p-6 border-t border-[var(--border-primary)]">
                <div className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <GlobeAltIcon className="w-4 h-4" />
                  {text.language}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map((lang) => (
                    <Link
                      key={lang.code}
                      href={`/${lang.code}${pathname.replace(/^\/(ka|tr|ru|az|en|hy)/, '')}`}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 rounded-xl border',
                        'text-sm font-medium transition-all',
                        locale === lang.code
                          ? 'border-[var(--sage)] bg-[var(--sage)]/5 text-[var(--sage)]'
                          : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--border-secondary)]'
                      )}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.code.toUpperCase()}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            {user && (
              <div className="p-6 border-t border-[var(--border-primary)]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 text-[var(--text-tertiary)] hover:text-[var(--error)] transition-colors"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5" />
                  <span className="font-medium">{text.logout}</span>
                </button>
              </div>
            )}
          </Dialog.Panel>
        </Transition.Child>
      </Dialog>
    </Transition>
  );
}
