'use client';

import { Sliders } from 'lucide-react';
import { openCookiePreferences } from '@/components/CookieBanner';

export default function OpenCookiesButton() {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-primary-600/20 transition-all shrink-0 active:scale-[0.98] cursor-pointer"
    >
      <Sliders className="w-4 h-4" />
      <span>Configurar Cookies</span>
    </button>
  );
}
