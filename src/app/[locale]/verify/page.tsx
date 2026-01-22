'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ShieldCheckIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DocumentCheckIcon,
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

interface VerifyPageProps {
  params: { locale: string };
}

type KycStatus = 'not_started' | 'pending' | 'in_progress' | 'approved' | 'rejected' | 'expired';

export default function VerifyPage({ params }: VerifyPageProps) {
  const { locale } = params;
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [status, setStatus] = useState<KycStatus>('not_started');
  const [isLoading, setIsLoading] = useState(true);
  const [isInitiating, setIsInitiating] = useState(false);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);

  const t = {
    ka: {
      title: 'ვერიფიკაცია',
      subtitle: 'დაადასტურეთ თქვენი ვინაობა',
      notStarted: 'ვერიფიკაცია არ დაწყებულა',
      notStartedDesc: 'გაიარეთ ვერიფიკაცია თქვენი ანგარიშის დასადასტურებლად',
      inProgress: 'მოლოდინში',
      inProgressDesc: 'თქვენი დოკუმენტები მოწმდება',
      approved: 'ვერიფიცირებული',
      approvedDesc: 'თქვენი ანგარიში დადასტურებულია',
      rejected: 'უარყოფილი',
      rejectedDesc: 'ვერიფიკაცია უარყოფილია',
      startVerification: 'ვერიფიკაციის დაწყება',
      tryAgain: 'თავიდან ცდა',
      benefits: 'ვერიფიკაციის უპირატესობები',
      benefit1: 'გამყიდველის ტელეფონის ნახვა',
      benefit2: 'მეტი ნდობა მყიდველებისგან',
      benefit3: 'პრიორიტეტული მხარდაჭერა',
      reason: 'მიზეზი',
    },
    tr: {
      title: 'Dogrulama',
      subtitle: 'Kimliginizi dogrulayin',
      notStarted: 'Dogrulama baslamadi',
      notStartedDesc: 'Hesabinizi dogrulamak icin dogrulama yapin',
      inProgress: 'Beklemede',
      inProgressDesc: 'Belgeleriniz inceleniyor',
      approved: 'Dogrulandi',
      approvedDesc: 'Hesabiniz dogrulandi',
      rejected: 'Reddedildi',
      rejectedDesc: 'Dogrulama reddedildi',
      startVerification: 'Dogrulamaya Basla',
      tryAgain: 'Tekrar Dene',
      benefits: 'Dogrulama Avantajlari',
      benefit1: 'Satici telefonunu gorun',
      benefit2: 'Alicilardan daha fazla guven',
      benefit3: 'Oncelikli destek',
      reason: 'Sebep',
    },
    ru: {
      title: 'Верификация',
      subtitle: 'Подтвердите вашу личность',
      notStarted: 'Верификация не начата',
      notStartedDesc: 'Пройдите верификацию для подтверждения аккаунта',
      inProgress: 'На рассмотрении',
      inProgressDesc: 'Ваши документы проверяются',
      approved: 'Подтверждено',
      approvedDesc: 'Ваш аккаунт верифицирован',
      rejected: 'Отклонено',
      rejectedDesc: 'Верификация отклонена',
      startVerification: 'Начать верификацию',
      tryAgain: 'Попробовать снова',
      benefits: 'Преимущества верификации',
      benefit1: 'Просмотр телефона продавца',
      benefit2: 'Больше доверия от покупателей',
      benefit3: 'Приоритетная поддержка',
      reason: 'Причина',
    },
    az: {
      title: 'Dogrulama',
      subtitle: 'Kimliginizi dogrulayin',
      notStarted: 'Dogrulama baslamayib',
      notStartedDesc: 'Hesabinizi dogrulamaq ucun dogrulama keçin',
      inProgress: 'Gozlemede',
      inProgressDesc: 'Senedleriniz yoxlanilir',
      approved: 'Dogrulanib',
      approvedDesc: 'Hesabiniz dogrulanib',
      rejected: 'Redd edilib',
      rejectedDesc: 'Dogrulama redd edilib',
      startVerification: 'Dogrulamaya Basla',
      tryAgain: 'Yeniden Cehd Et',
      benefits: 'Dogrulama Ustunlukleri',
      benefit1: 'Satici telefonunu gorun',
      benefit2: 'Alicilardan daha cox etibar',
      benefit3: 'Oncelikli destek',
      reason: 'Sebeb',
    },
    en: {
      title: 'Verification',
      subtitle: 'Verify your identity',
      notStarted: 'Verification not started',
      notStartedDesc: 'Complete verification to confirm your account',
      inProgress: 'Under Review',
      inProgressDesc: 'Your documents are being reviewed',
      approved: 'Verified',
      approvedDesc: 'Your account is verified',
      rejected: 'Rejected',
      rejectedDesc: 'Verification was rejected',
      startVerification: 'Start Verification',
      tryAgain: 'Try Again',
      benefits: 'Verification Benefits',
      benefit1: 'View seller phone numbers',
      benefit2: 'More trust from buyers',
      benefit3: 'Priority support',
      reason: 'Reason',
    },
    hy: {
      title: 'Stugutyun',
      subtitle: 'Hastatekeq dzer inqnutyuny',
      notStarted: 'Stugutyuny chsksvats',
      notStartedDesc: 'Anjek stugum dzer hashivy hastatelu hamar',
      inProgress: 'Qnnarkvum e',
      inProgressDesc: 'Dzer pasterny stugvum en',
      approved: 'Hastatvats',
      approvedDesc: 'Dzer hashivy hastatvats e',
      rejected: 'Merjvats',
      rejectedDesc: 'Stugumnery merjvel en',
      startVerification: 'Sksel stugutyuny',
      tryAgain: 'Krknel pordzel',
      benefits: 'Stugutyuni aravelmuyunnery',
      benefit1: 'Tesnel vacharoghi herakhosaharmary',
      benefit2: 'Aveli shat vstahutyun gnordneris',
      benefit3: 'Arajnahaert ajakckutyun',
      reason: 'Patchar',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/verify`);
      return;
    }

    if (isAuthenticated) {
      fetchStatus();
    }
  }, [isAuthenticated, authLoading, router, locale]);

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/kyc/status');
      if (response.ok) {
        const data = await response.json();
        setStatus(data.status);
        setRejectionReason(data.rejectionReason);
      }
    } catch (error) {
      console.error('Error fetching KYC status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartVerification = async () => {
    setIsInitiating(true);
    setError('');

    try {
      const response = await fetch('/api/kyc/initiate', { method: 'POST' });
      const data = await response.json();

      if (response.ok) {
        setStatus('in_progress');

        if (process.env.NEXT_PUBLIC_SUMSUB_ENABLED === 'true' && data.accessToken) {
          console.log('Sumsub access token received, integrate WebSDK here');
        }
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to initiate verification');
    } finally {
      setIsInitiating(false);
    }
  };

  const statusConfig = {
    not_started: {
      icon: ShieldCheckIcon,
      color: 'text-[var(--text-tertiary)]',
      bgColor: 'bg-[var(--bg-tertiary)]',
      title: text.notStarted,
      description: text.notStartedDesc,
    },
    pending: {
      icon: ClockIcon,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
      title: text.inProgress,
      description: text.inProgressDesc,
    },
    in_progress: {
      icon: DocumentCheckIcon,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      title: text.inProgress,
      description: text.inProgressDesc,
    },
    approved: {
      icon: CheckCircleIcon,
      color: 'text-green-500',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      title: text.approved,
      description: text.approvedDesc,
    },
    rejected: {
      icon: XCircleIcon,
      color: 'text-red-500',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
      title: text.rejected,
      description: text.rejectedDesc,
    },
    expired: {
      icon: ClockIcon,
      color: 'text-orange-500',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
      title: text.rejected,
      description: text.rejectedDesc,
    },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  if (authLoading || isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--sage)]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-primary)] transition-colors">
      <div className="max-w-2xl mx-auto px-4 lg:px-6 py-8 lg:py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-2">
              {text.title}
            </h1>
            <p className="text-[var(--text-tertiary)]">{text.subtitle}</p>
          </div>

          <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-8 text-center">
            <div
              className={`w-20 h-20 mx-auto mb-6 rounded-full ${config.bgColor} flex items-center justify-center`}
            >
              <StatusIcon className={`w-10 h-10 ${config.color}`} />
            </div>

            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              {config.title}
            </h2>
            <p className="text-[var(--text-tertiary)] mb-6">{config.description}</p>

            {status === 'rejected' && rejectionReason && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl text-left">
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  {text.reason}: {rejectionReason}
                </p>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            {(status === 'not_started' || status === 'rejected' || status === 'expired') && (
              <Button onClick={handleStartVerification} isLoading={isInitiating}>
                {status === 'not_started' ? text.startVerification : text.tryAgain}
              </Button>
            )}

            {status === 'approved' && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 dark:text-green-400 font-medium">
                <CheckCircleIcon className="w-5 h-5" />
                {text.approved}
              </div>
            )}
          </div>

          {status !== 'approved' && (
            <div className="mt-8 bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">
                {text.benefits}
              </h3>
              <ul className="space-y-3">
                {[text.benefit1, text.benefit2, text.benefit3].map((benefit, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <CheckCircleIcon className="w-5 h-5 text-[var(--sage)]" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
