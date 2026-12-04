'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Search, GraduationCap, BookOpen, Heart } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/context/LanguageContext';
import { useFavorites } from '@/context/FavoritesContext';

export default function Header() {
  const { t } = useLanguage();
  const { favorites, setIsComparatorOpen } = useFavorites();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      const input = document.getElementById('main-search-input');
      if (input) {
        e.preventDefault();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => input.focus(), 250);
      }
    }
  };

  return (
    <header
      data-google-ad-ignore="true"
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled ? 'header-glass-scrolled' : 'header-glass-top'
      }`}
    >
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex justify-between h-20 items-center gap-2" aria-label="Navegación principal">
          <Link href="/" className="flex items-center gap-1 group min-w-0" aria-label="InfoEdu CV - Inicio">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center -ml-3 sm:-ml-4">
              <Image
                src="/logo.svg"
                alt="InfoEdu Logo"
                fill
                className="object-contain scale-[1.75] translate-y-3"
                priority
              />
            </div>
            <span className="font-bold text-lg sm:text-xl text-gray-900 dark:text-white tracking-tight truncate">
              InfoEdu{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#e59829] dark:from-primary-400 dark:to-amber-400">
                <span className="hidden lg:inline">Comunitat Valenciana</span>
                <span className="lg:hidden">CV</span>
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              <Link
                href="/fp"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
              >
                <GraduationCap className="w-4 h-4 text-rose-500" />
                <span>FP</span>
              </Link>
              <Link
                href="/guias"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span>Guías GVA</span>
              </Link>
              <Link
                href="/"
                onClick={handleSearchClick}
                className="group flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-md hover:shadow-amber-500/30 hover:-translate-y-0.5 transition-all duration-300 border border-amber-400/30"
              >
                <Search className="h-3.5 w-3.5 text-white group-hover:scale-110 transition-transform" />
                <span>{t.nav.searchSchools}</span>
              </Link>
            </div>

            {favorites.length > 0 && (
              <button
                type="button"
                onClick={() => setIsComparatorOpen(true)}
                aria-label="Abrir comparador de centros guardados"
                title="Comparar centros guardados"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25 text-xs font-extrabold hover:bg-rose-500/25 transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span>{favorites.length}</span>
              </button>
            )}

            <LanguageSelector />
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
