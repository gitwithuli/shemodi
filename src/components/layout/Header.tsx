'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  HeartIcon,
  UserCircleIcon,
  PlusCircleIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui';
import { MobileNav } from './MobileNav';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DarkModeToggle } from './DarkModeToggle';
import { SearchBar } from '@/components/search/SearchBar';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useAuth } from '@/contexts/AuthContext';
import { useUnreadCount } from '@/hooks/useUnreadCount';

interface HeaderProps {
  locale: string;
}

export function Header({ locale }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { favorites } = useFavorites();
  const { user, isAuthenticated, signOut, isLoading } = useAuth();
  const { unreadCount } = useUnreadCount({ enabled: isAuthenticated });

  const handleLogout = () => {
    signOut({ callbackUrl: `/${locale}` });
  };

  const t = {
    ka: { postAd: 'დამატება', login: 'შესვლა', search: 'ძებნა', favorites: 'ფავორიტები' },
    tr: { postAd: 'İlan Ver', login: 'Giriş', search: 'Ara', favorites: 'Favoriler' },
    ru: { postAd: 'Подать', login: 'Войти', search: 'Поиск', favorites: 'Избранное' },
    az: { postAd: 'Elan ver', login: 'Giriş', search: 'Axtar', favorites: 'Sevimlilər' },
    en: { postAd: 'Post Ad', login: 'Sign In', search: 'Search', favorites: 'Favorites' },
    hy: { postAd: 'Teghakayel', login: 'Mutq', search: 'Pntrel', favorites: 'Nakhyntrats' },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)] transition-colors">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href={`/${locale}`} className="flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--sage)] flex items-center justify-center">
                  <span className="text-white font-bold text-xl">შ</span>
                </div>
                <div className="hidden sm:block">
                  <div className="font-bold text-xl text-[var(--text-primary)] leading-none tracking-tight">
                    Shemodi
                  </div>
                  <div className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    {locale === 'ka' ? 'იყიდე • გაყიდე' : locale === 'tr' ? 'Al • Sat' : locale === 'ru' ? 'Купить • Продать' : 'Buy • Sell'}
                  </div>
                </div>
              </div>
            </Link>

            {/* Desktop search */}
            <div className="hidden lg:block flex-1 max-w-xl mx-8">
              <SearchBar locale={locale} />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {/* Mobile search toggle */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="lg:hidden p-2.5 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] text-[var(--text-secondary)] transition-colors"
              >
                <MagnifyingGlassIcon className="w-5 h-5" />
              </button>

              {/* Dark mode toggle */}
              <DarkModeToggle />

              {/* Language switcher */}
              <div className="hidden sm:block">
                <LanguageSwitcher locale={locale} variant="compact" />
              </div>

              {/* Messages */}
              {isAuthenticated && (
                <Link
                  href={`/${locale}/messages`}
                  className="relative p-2.5 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] text-[var(--text-secondary)] transition-colors"
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--sage)] text-white text-xs font-semibold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Favorites */}
              <Link
                href={`/${locale}/favorites`}
                className="relative p-2.5 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] text-[var(--text-secondary)] transition-colors"
              >
                <HeartIcon className="w-5 h-5" />
                {favorites.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--sage)] text-white text-xs font-semibold rounded-full flex items-center justify-center">
                    {favorites.length > 9 ? '9+' : favorites.length}
                  </span>
                )}
              </Link>

              {/* User menu / Login */}
              {isLoading ? (
                <div className="w-8 h-8 rounded-full bg-[var(--gray-100)] dark:bg-[var(--gray-800)] animate-pulse" />
              ) : isAuthenticated && user ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 p-2 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] transition-colors">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name || 'User'}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[var(--sage)] flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 py-2 bg-[var(--bg-elevated)] rounded-xl shadow-lg border border-[var(--border-primary)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="px-4 py-2 border-b border-[var(--border-primary)]">
                      <p className="font-medium text-[var(--text-primary)]">{user.name}</p>
                      <p className="text-sm text-[var(--text-tertiary)] truncate">{user.email}</p>
                    </div>
                    <Link
                      href={`/${locale}/my-listings`}
                      className="block px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)]"
                    >
                      {locale === 'ka' ? 'ჩემი განცხადებები' : locale === 'tr' ? 'İlanlarım' : locale === 'ru' ? 'Мои объявления' : 'My Listings'}
                    </Link>
                    <Link
                      href={`/${locale}/messages`}
                      className="flex items-center justify-between px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)]"
                    >
                      <span>{locale === 'ka' ? 'შეტყობინებები' : locale === 'tr' ? 'Mesajlar' : locale === 'ru' ? 'Сообщения' : 'Messages'}</span>
                      {unreadCount > 0 && (
                        <span className="w-5 h-5 bg-[var(--sage)] text-white text-xs font-semibold rounded-full flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-[var(--error)] hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)]"
                    >
                      {locale === 'ka' ? 'გასვლა' : locale === 'tr' ? 'Çıkış' : locale === 'ru' ? 'Выйти' : 'Logout'}
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/${locale}/login`}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] text-[var(--text-secondary)] font-medium transition-colors"
                >
                  <UserCircleIcon className="w-5 h-5" />
                  <span className="text-sm">{text.login}</span>
                </Link>
              )}

              {/* Post ad button */}
              <Link href={`/${locale}/post`}>
                <Button size="sm" className="hidden sm:flex rounded-full">
                  <PlusCircleIcon className="w-4 h-4" />
                  <span className="hidden md:inline ml-1.5">{text.postAd}</span>
                </Button>
              </Link>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2.5 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-[var(--gray-800)] text-[var(--text-secondary)] transition-colors"
              >
                <Bars3Icon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile search bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-[var(--border-primary)]"
            >
              <div className="p-4">
                <SearchBar locale={locale} onSearch={() => setIsSearchOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile navigation drawer */}
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        locale={locale}
      />
    </>
  );
}
