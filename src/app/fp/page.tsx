import { Metadata } from 'next';
import Link from 'next/link';
import { GraduationCap, BookOpen, ArrowRight, ChevronRight, Search } from 'lucide-react';
import { getDirectoryIndexes } from '@/lib/seo';

export const dynamic = 'force-static';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

export const metadata: Metadata = {
  title: 'Formación Profesional (FP) en la Comunitat Valenciana: 26 Familias y Ciclos',
  description:
    'Catálogo oficial de Formación Profesional (FP Básica, Grado Medio y Grado Superior) en Valencia, Alicante y Castellón. Explora las 26 familias profesionales y los 463 institutos y centros donde estudiarlas.',
  alternates: {
    canonical: '/fp',
  },
  openGraph: {
    title: 'Estudiar FP en la Comunitat Valenciana: Familias Profesionales y Centros',
    description:
      'Consulta todas las familias profesionales y los más de 210 ciclos formativos de Grado Básico, Medio y Superior en centros públicos, concertados y privados de la GVA.',
    url: '/fp',
    type: 'website',
  },
};

export default async function FpIndexPage() {
  const { fpFamiliesList } = await getDirectoryIndexes();

  const totalUniqueCycles = fpFamiliesList.reduce((acc, fam) => acc + fam.cycles.length, 0);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Formación Profesional (FP)', item: `${BASE_URL}/fp` },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">Formación Profesional (FP)</span>
      </nav>

      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-500 via-amber-500 to-primary-600" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-wider mb-3 border border-rose-500/20">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Oferta Oficial GVA • FP Básica, Grado Medio y Grado Superior</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
          Formación Profesional (FP) en la{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-[#d38c28] to-amber-500 dark:from-rose-400 dark:to-amber-400">
            Comunitat Valenciana
          </span>
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed mb-6">
          Explora las <strong>{fpFamiliesList.length} familias profesionales oficiales</strong> y los{' '}
          <strong>{totalUniqueCycles} ciclos formativos</strong> autorizados en institutos públicos (IES), Centros
          Integrados de FP (CIPFP) y centros privados o concertados de Valencia, Alicante y Castellón.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/?level=FP"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Buscar ciclos FP por siglas (DAW, DAM, TCAE…)</span>
          </Link>
          <Link
            href="/guias/formacion-profesional-fp-comunitat-valenciana"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 dark:bg-white/10 text-gray-800 dark:text-white border border-slate-200 dark:border-white/10 font-bold text-xs sm:text-sm hover:-translate-y-0.5 transition-all"
          >
            <BookOpen className="w-4 h-4 text-rose-500" />
            <span>Guía de admisión y acceso a FP GVA</span>
          </Link>
        </div>
      </header>

      <section>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-5">
          Las {fpFamiliesList.length} Familias Profesionales de FP
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {fpFamiliesList.map((fam) => {
            const topAcronyms = fam.cycles
              .map((c) => c.acronym)
              .filter((a): a is string => Boolean(a))
              .slice(0, 4);

            return (
              <Link
                key={fam.slug}
                href={`/fp/${fam.slug}`}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between group hover:border-rose-500/50 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                      {fam.cycles.length} {fam.cycles.length === 1 ? 'ciclo' : 'ciclos'}
                    </span>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      {fam.centers.length} {fam.centers.length === 1 ? 'centro' : 'centros'}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors mb-2">
                    {fam.name}
                  </h3>

                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                    {fam.cycles
                      .slice(0, 3)
                      .map((c) => c.name)
                      .join(' • ')}
                  </p>

                  {topAcronyms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {topAcronyms.map((ac) => (
                        <span
                          key={ac}
                          className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25"
                        >
                          {ac}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200/40 dark:border-white/10 flex items-center justify-between text-xs font-bold text-primary-600 dark:text-primary-400">
                  <span>
                    Valencia ({fam.byProvince.valencia}) • Alicante ({fam.byProvince.alicante}) • Castellón (
                    {fam.byProvince.castellon})
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
