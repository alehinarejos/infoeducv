import { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Clock, ArrowRight, ChevronRight } from 'lucide-react';
import { PRACTICAL_GUIDES } from '@/data/guides';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Guías Educativas GVA: Admisión Telematricula, Baremo de Puntos y FP',
  description:
    'Guías prácticas actualizadas para familias y estudiantes en la Comunitat Valenciana: cómo solicitar plaza en Telematricula.es, calcular puntos del baremo escolar y elegir ciclo de FP.',
  alternates: {
    canonical: '/guias',
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">Guías Educativas GVA</span>
      </nav>

      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-wider mb-3 border border-primary-500/20">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Orientación Práctica • Comunitat Valenciana</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-3">
          Guías de Admisión Escolar, Baremo y FP en la Comunitat Valenciana
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
          Recursos claros y actualizados para ayudarte a elegir colegio, instituto o ciclo formativo, entender el
          baremo de puntos de la Conselleria d&apos;Educació y tramitar tu matrícula sin errores.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {PRACTICAL_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guias/${guide.slug}`}
            className="glass-card rounded-2xl p-6 sm:p-8 group hover:border-amber-500/50 transition-all block"
          >
            <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                {guide.badge}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {guide.readingTime}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-2.5">
              {guide.title}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
              {guide.description}
            </p>

            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-primary-600 dark:text-primary-400">
              <span>Leer guía completa</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
