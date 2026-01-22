'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

interface FooterProps {
  locale: string;
}

const footerLinks = {
  company: {
    title: { ka: 'კომპანია', tr: 'Şirket', ru: 'Компания', az: 'Şirkət', en: 'Company', hy: 'Ynkerutyun' },
    links: [
      { href: '/about', label: { ka: 'ჩვენს შესახებ', tr: 'Hakkımızda', ru: 'О нас', az: 'Haqqımızda', en: 'About Us', hy: 'Mer masin' } },
      { href: '/contact', label: { ka: 'კონტაქტი', tr: 'İletişim', ru: 'Контакты', az: 'Əlaqə', en: 'Contact', hy: 'Kap' } },
      { href: '/careers', label: { ka: 'კარიერა', tr: 'Kariyer', ru: 'Карьера', az: 'Karyera', en: 'Careers', hy: 'Kariera' } },
    ],
  },
  support: {
    title: { ka: 'დახმარება', tr: 'Destek', ru: 'Поддержка', az: 'Dəstək', en: 'Support', hy: 'Ajakcotyun' },
    links: [
      { href: '/help', label: { ka: 'დახმარება', tr: 'Yardım', ru: 'Помощь', az: 'Kömək', en: 'Help Center', hy: 'Ognutyan kentron' } },
      { href: '/safety', label: { ka: 'უსაფრთხოება', tr: 'Güvenlik', ru: 'Безопасность', az: 'Təhlükəsizlik', en: 'Safety Tips', hy: 'Anvtangutyun' } },
      { href: '/faq', label: { ka: 'FAQ', tr: 'SSS', ru: 'FAQ', az: 'FAQ', en: 'FAQ', hy: 'FAQ' } },
    ],
  },
  legal: {
    title: { ka: 'სამართლებრივი', tr: 'Yasal', ru: 'Правовая информация', az: 'Hüquqi', en: 'Legal', hy: 'Iravakan' },
    links: [
      { href: '/terms', label: { ka: 'პირობები', tr: 'Şartlar', ru: 'Условия', az: 'Şərtlər', en: 'Terms', hy: 'Paymanagrer' } },
      { href: '/privacy', label: { ka: 'კონფიდენციალურობა', tr: 'Gizlilik', ru: 'Конфиденциальность', az: 'Məxfilik', en: 'Privacy', hy: 'Gakhtniqutyun' } },
      { href: '/cookies', label: { ka: 'Cookie პოლიტიკა', tr: 'Çerez Politikası', ru: 'Политика Cookie', az: 'Cookie Siyasəti', en: 'Cookie Policy', hy: 'Cookie qaghaqakanutyun' } },
    ],
  },
};

const t = {
  ka: {
    tagline: 'იყიდე • გაყიდე',
    description: 'საქართველოს უდიდესი მარკეტფლეისი მანქანებისთვის.',
    location: 'თბილისი, საქართველო',
    rights: 'ყველა უფლება დაცულია.',
    madeIn: 'შექმნილია ❤️-ით თბილისში',
    downloadApp: 'აპლიკაცია',
    followUs: 'გამოგვყევით',
  },
  tr: {
    tagline: 'Al • Sat',
    description: 'Gürcistan\'ın en büyük araç pazarı.',
    location: 'Tiflis, Gürcistan',
    rights: 'Tüm hakları saklıdır.',
    madeIn: 'Tiflis\'te ❤️ ile yapıldı',
    downloadApp: 'Uygulamalar',
    followUs: 'Bizi takip edin',
  },
  ru: {
    tagline: 'Купить • Продать',
    description: 'Крупнейший автомобильный маркетплейс Грузии.',
    location: 'Тбилиси, Грузия',
    rights: 'Все права защищены.',
    madeIn: 'Сделано с ❤️ в Тбилиси',
    downloadApp: 'Приложения',
    followUs: 'Подпишитесь',
  },
  az: {
    tagline: 'Al • Sat',
    description: 'Gürcüstanın ən böyük avtomobil bazarı.',
    location: 'Tbilisi, Gürcüstan',
    rights: 'Bütün hüquqlar qorunur.',
    madeIn: 'Tbilisidə ❤️ ilə hazırlanıb',
    downloadApp: 'Tətbiqlər',
    followUs: 'Bizi izləyin',
  },
  en: {
    tagline: 'Buy • Sell',
    description: "Georgia's largest car marketplace.",
    location: 'Tbilisi, Georgia',
    rights: 'All rights reserved.',
    madeIn: 'Made with ❤️ in Tbilisi',
    downloadApp: 'Get the app',
    followUs: 'Follow us',
  },
  hy: {
    tagline: 'Gnel • Vacharrel',
    description: 'Vrastani amenamets avtomekhenai shruka.',
    location: 'Tbilisi, Vrastan',
    rights: 'Bolor iravunqnery pashtvats en.',
    madeIn: 'Steghtsvel e ❤️-ov Tbilisium',
    downloadApp: 'Havelvats',
    followUs: 'Hetevek mez',
  },
};

type Locale = 'ka' | 'tr' | 'ru' | 'az' | 'en' | 'hy';

export function Footer({ locale }: FooterProps) {
  const loc = (locale as Locale) || 'ka';
  const text = t[loc] || t.ka;

  const getLabel = (labels: Record<string, string>) => labels[loc] || labels.ka;

  const socialLinks = [
    {
      name: 'Facebook',
      href: 'https://facebook.com',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: 'https://instagram.com',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      ),
    },
    {
      name: 'X',
      href: 'https://twitter.com',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: 'https://youtube.com',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="bg-[var(--gray-900)] text-white relative overflow-hidden">
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20 pointer-events-none" />

      {/* Main footer content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top section */}
        <div className="py-10 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Brand section - full width on mobile, 4 cols on desktop */}
            <div className="lg:col-span-4">
              <Link href={`/${locale}`} className="inline-flex items-center gap-3 group">
                <motion.div
                  whileHover={{ scale: 1.05, rotate: -3 }}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--sage)] flex items-center justify-center shadow-lg shadow-[var(--sage)]/20"
                >
                  <span className="text-white font-bold text-xl">შ</span>
                </motion.div>
                <div>
                  <div className="font-bold text-lg sm:text-xl leading-none tracking-tight">Shemodi</div>
                  <div className="text-xs text-white/40 tracking-widest uppercase mt-0.5">{text.tagline}</div>
                </div>
              </Link>

              <p className="mt-5 text-sm sm:text-base text-white/60 max-w-sm leading-relaxed">
                {text.description}
              </p>

              {/* Contact info - improved mobile layout */}
              <div className="mt-6 space-y-3">
                <a href="tel:+995XXXXXXXX" className="flex items-center gap-3 text-sm text-white/50 hover:text-white/80 transition-colors group">
                  <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <PhoneIcon className="w-4 h-4" />
                  </span>
                  <span>+995 XXX XXX XXX</span>
                </a>
                <a href="mailto:info@shemodi.ge" className="flex items-center gap-3 text-sm text-white/50 hover:text-white/80 transition-colors group">
                  <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <EnvelopeIcon className="w-4 h-4" />
                  </span>
                  <span>info@shemodi.ge</span>
                </a>
                <div className="flex items-center gap-3 text-sm text-white/50">
                  <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <MapPinIcon className="w-4 h-4" />
                  </span>
                  <span>{text.location}</span>
                </div>
              </div>
            </div>

            {/* Links sections - responsive grid */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-6 lg:gap-8">
                {Object.values(footerLinks).map((section, idx) => (
                  <div key={idx}>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-white/30 mb-4">
                      {getLabel(section.title)}
                    </h4>
                    <ul className="space-y-2.5">
                      {section.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={`/${locale}${link.href}`}
                            className="text-sm text-white/60 hover:text-white transition-colors inline-block py-0.5"
                          >
                            {getLabel(link.label)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Middle section - App & Social */}
        <div className="py-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            {/* App download */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/30 mb-3">
                {text.downloadApp}
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <motion.a
                  href="#"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-10 sm:h-11 px-4 rounded-lg bg-white/10 hover:bg-white/15 flex items-center gap-2.5 text-sm font-medium transition-colors"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <span className="hidden xs:inline">App Store</span>
                  <span className="xs:hidden">iOS</span>
                </motion.a>
                <motion.a
                  href="#"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-10 sm:h-11 px-4 rounded-lg bg-white/10 hover:bg-white/15 flex items-center gap-2.5 text-sm font-medium transition-colors"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z"/>
                  </svg>
                  <span className="hidden xs:inline">Google Play</span>
                  <span className="xs:hidden">Android</span>
                </motion.a>
              </div>
            </div>

            {/* Social links */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/30 mb-3">
                {text.followUs}
              </p>
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-white/60 hover:bg-white/15 hover:text-white transition-colors"
                    aria-label={social.name}
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-5 sm:py-6 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-white/40">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} Shemodi. {text.rights}
            </p>
            <p className="text-center sm:text-right">{text.madeIn}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
