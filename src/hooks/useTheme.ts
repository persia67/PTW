import { useState, useEffect } from 'react';

export type ThemeMode = 'dark' | 'light' | 'cyber' | 'navy';

export interface ThemeOption {
  id: ThemeMode;
  name: string;
  description: string;
  bgPreview: string;
  accentPreview: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'dark',
    name: 'تاریک صنعتی',
    description: 'تم متالیک با نارنجی ایمنی (پیش‌فرض)',
    bgPreview: 'bg-[#0c0c0e]',
    accentPreview: 'bg-[#ff4d00]',
  },
  {
    id: 'light',
    name: 'روشن اتاق کنترل',
    description: 'تم سفارشی روشن با وضوح بالا',
    bgPreview: 'bg-[#f4f5f8]',
    accentPreview: 'bg-[#e64a19]',
  },
  {
    id: 'cyber',
    name: 'ایمنی فسفری',
    description: 'کنتراست بالا با سبز نئون ایمنی',
    bgPreview: 'bg-[#080c0a]',
    accentPreview: 'bg-[#00ffaa]',
  },
  {
    id: 'navy',
    name: 'سرمه‌ای فولادی',
    description: 'تم تاریک سرمه‌ای با آبی الکتریک',
    bgPreview: 'bg-[#0a111e]',
    accentPreview: 'bg-[#38bdf8]',
  }
];

const THEME_STORAGE_KEY = 'ptw_app_theme';

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && ['dark', 'light', 'cyber', 'navy'].includes(saved)) {
      return saved as ThemeMode;
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  return { theme, setTheme, THEME_OPTIONS };
}
