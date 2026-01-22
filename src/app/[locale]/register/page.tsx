'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { UserIcon, EnvelopeIcon, LockClosedIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { Button, Input } from '@/components/ui';

interface RegisterPageProps {
  params: { locale: string };
}

export default function RegisterPage({ params }: RegisterPageProps) {
  const { locale } = params;
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const t = {
    ka: {
      title: 'რეგისტრაცია',
      subtitle: 'შექმენით თქვენი ანგარიში',
      name: 'სახელი',
      email: 'ელ. ფოსტა',
      phone: 'ტელეფონი',
      password: 'პაროლი',
      confirmPassword: 'გაიმეორეთ პაროლი',
      register: 'რეგისტრაცია',
      hasAccount: 'უკვე გაქვთ ანგარიში?',
      login: 'შესვლა',
      passwordMismatch: 'პაროლები არ ემთხვევა',
      passwordTooShort: 'პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს',
      terms: 'რეგისტრაციით თქვენ ეთანხმებით',
      termsLink: 'წესებს და პირობებს',
    },
    tr: {
      title: 'Kayıt Ol',
      subtitle: 'Hesabınızı oluşturun',
      name: 'Ad Soyad',
      email: 'E-posta',
      phone: 'Telefon',
      password: 'Şifre',
      confirmPassword: 'Şifreyi Onayla',
      register: 'Kayıt Ol',
      hasAccount: 'Zaten hesabınız var mı?',
      login: 'Giriş Yap',
      passwordMismatch: 'Şifreler eşleşmiyor',
      passwordTooShort: 'Şifre en az 6 karakter olmalı',
      terms: 'Kayıt olarak kabul etmiş olursunuz',
      termsLink: 'Şartlar ve Koşullar',
    },
    ru: {
      title: 'Регистрация',
      subtitle: 'Создайте аккаунт',
      name: 'Имя Фамилия',
      email: 'Эл. почта',
      phone: 'Телефон',
      password: 'Пароль',
      confirmPassword: 'Подтвердите пароль',
      register: 'Зарегистрироваться',
      hasAccount: 'Уже есть аккаунт?',
      login: 'Войти',
      passwordMismatch: 'Пароли не совпадают',
      passwordTooShort: 'Пароль должен быть минимум 6 символов',
      terms: 'Регистрируясь, вы соглашаетесь с',
      termsLink: 'Условиями использования',
    },
    az: {
      title: 'Qeydiyyat',
      subtitle: 'Hesabınızı yaradın',
      name: 'Ad Soyad',
      email: 'E-poçt',
      phone: 'Telefon',
      password: 'Şifrə',
      confirmPassword: 'Şifrəni təsdiqləyin',
      register: 'Qeydiyyat',
      hasAccount: 'Artıq hesabınız var?',
      login: 'Daxil ol',
      passwordMismatch: 'Şifrələr uyğun gəlmir',
      passwordTooShort: 'Şifrə ən azı 6 simvol olmalıdır',
      terms: 'Qeydiyyatdan keçməklə razılaşırsınız',
      termsLink: 'Şərtlər və Qaydalar',
    },
    en: {
      title: 'Sign Up',
      subtitle: 'Create your account',
      name: 'Full Name',
      email: 'Email',
      phone: 'Phone',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      register: 'Sign Up',
      hasAccount: 'Already have an account?',
      login: 'Sign In',
      passwordMismatch: 'Passwords do not match',
      passwordTooShort: 'Password must be at least 6 characters',
      terms: 'By signing up, you agree to our',
      termsLink: 'Terms and Conditions',
    },
    hy: {
      title: 'Grancvel',
      subtitle: 'Stextsek dzer hashivy',
      name: 'Anun Azganun',
      email: 'El. post',
      phone: 'Herakhosahhamar',
      password: 'Gakhtnabary',
      confirmPassword: 'Hastatseq gakhtnabary',
      register: 'Grancvel',
      hasAccount: 'Arden uneq hashiv?',
      login: 'Mutq gortsel',
      passwordMismatch: 'Gakhtnabarnery chen hamatexum',
      passwordTooShort: 'Gakhtnabary petq e lini minimum 6 nshanatsnic',
      terms: 'Grancvelelov duk hamadzayn ek',
      termsLink: 'Paymannerin',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (formData.password.length < 6) {
      newErrors.password = text.passwordTooShort;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = text.passwordMismatch;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    localStorage.setItem(
      'ge-market-user',
      JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      })
    );

    router.push(`/${locale}`);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-8 sm:py-12 px-4 bg-[var(--bg-primary)] transition-colors">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-2">{text.title}</h1>
          <p className="text-[var(--text-tertiary)]">{text.subtitle}</p>
        </div>

        <div className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-6 sm:p-8 shadow-sm transition-colors">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <Input
              label={text.name}
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              leftIcon={<UserIcon className="w-5 h-5" />}
              required
            />

            <Input
              label={text.email}
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              leftIcon={<EnvelopeIcon className="w-5 h-5" />}
              required
            />

            <Input
              label={text.phone}
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+995 XXX XXX XXX"
              leftIcon={<PhoneIcon className="w-5 h-5" />}
            />

            <Input
              label={text.password}
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              leftIcon={<LockClosedIcon className="w-5 h-5" />}
              error={errors.password}
              required
            />

            <Input
              label={text.confirmPassword}
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              leftIcon={<LockClosedIcon className="w-5 h-5" />}
              error={errors.confirmPassword}
              required
            />

            <p className="text-sm text-[var(--text-tertiary)] text-center">
              {text.terms}{' '}
              <Link href={`/${locale}/terms`} className="text-[var(--sage)] hover:underline">
                {text.termsLink}
              </Link>
            </p>

            <Button type="submit" fullWidth isLoading={isLoading}>
              {text.register}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-[var(--text-tertiary)]">
          {text.hasAccount}{' '}
          <Link
            href={`/${locale}/login`}
            className="text-[var(--sage)] hover:text-[var(--sage-dark)] font-semibold"
          >
            {text.login}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
