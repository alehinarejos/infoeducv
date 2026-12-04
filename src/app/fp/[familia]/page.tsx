import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  GraduationCap,
  MapPin,
  Building,
  ArrowRight,
  ChevronRight,
  Search,
} from 'lucide-react';
import { getDirectoryIndexes } from '@/lib/seo';
import { formatLocationName, formatSchoolName, getCenterSlug } from '@/lib/slug';

export const dynamic = 'force-static';
export const dynamicParams = false;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

export async function generateStaticParams() {
  const { fpFamiliesList } = await getDirectoryIndexes();
  return fpFamiliesList.map((f) => ({ familia: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ familia: string }>;
}): Promise<Metadata> {
  const { familia } = await params;
  const { fpFamiliesMap } = await getDirectoryIndexes();
  const hub = fpFamiliesMap.get(familia);

  if (!hub) {
    return { title: 'Familia FP no encontrada', robots: { index: false, follow: false } };
  }

  const acronyms = hub.cycles
    .map((c) => c.acronym)
    .filter((a): a is string => Boolean(a))
    .slice(0, 4);
  const acronymStr = acronyms.length > 0 ? ` (${acronyms.join(', ')})` : '';

  const title = `FP de ${hub.name}${acronymStr} en Valencia, Alicante y Castellón`;
  const description = `Dónde estudiar FP de ${hub.name} en la Comunitat Valenciana: ${hub.cycles.length} ciclos formativos oficiales${acronymStr} impartidos en ${hub.centers.length} institutos y centros públicos, concertados y privados.`;

  const ogParams = new URLSearchParams({
    title: `FP ${hub.name}`,
    subtitle: `${hub.cycles.length} ciclos oficiales en ${hub.centers.length} centros de la Comunitat Valenciana`,
    badge: 'FORMACIÓN PROFESIONAL GVA',
    meta: `Valencia (${hub.byProvince.valencia}) • Alicante (${hub.byProvince.alicante}) • Castellón (${hub.byProvince.castellon})`,
  });

  return {
    title,
    description,
    alternates: {
      canonical: `/fp/${hub.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/fp/${hub.slug}`,
      type: 'website',
      images: [{ url: `/api/og?${ogParams.toString()}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/api/og?${ogParams.toString()}`],
    },
  };
}

export default async function FpFamilyPage({
  params,
}: {
  params: Promise<{ familia: string }>;
}) {
  const { familia } = await params;
  const { fpFamiliesMap, fpFamiliesList } = await getDirectoryIndexes();
  const hub = fpFamiliesMap.get(familia);

  if (!hub) {
    notFound();
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Formación Profesional', item: `${BASE_URL}/fp` },
      { '@type': 'ListItem', position: 3, name: hub.name, item: `${BASE_URL}/fp/${hub.slug}` },
    ],
  };

  const otherFamilies = fpFamiliesList.filter((f) => f.slug !== hub.slug).slice(0, 8);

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
        <Link href="/fp" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Formación Profesional
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">{hub.name}</span>
      </nav>

      {/* Header */}
      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-500 via-amber-500 to-primary-600" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-wider mb-3 border border-rose-500/20">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Familia Profesional GVA</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
          Ciclos de FP en{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-[#d38c28] to-amber-500 dark:from-rose-400 dark:to-amber-400">
            {hub.name}
          </span>
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed mb-6">
          En la Comunitat Valenciana existen <strong>{hub.centers.length} centros educativos</strong> autorizados para
          impartir los <strong>{hub.cycles.length} títulos oficiales</strong> de la familia de{' '}
          <strong>{hub.name}</strong>: {hub.byProvince.valencia} en Valencia, {hub.byProvince.alicante} en Alicante y{' '}
          {hub.byProvince.castellon} en Castellón.
        </p>

        <Link
          href={`/?level=FP&family=${encodeURIComponent(hub.name)}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all"
        >
          <Search className="w-4 h-4" />
          <span>Filtrar por provincia, grado o titularidad en el buscador</span>
        </Link>
      </header>

      {/* Official Cycles Table/Cards */}
      <section className="mb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-5">
          Títulos oficiales de {hub.name} ({hub.cycles.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {hub.cycles.map((cycle) => (
            <Link
              key={`${cycle.grade}-${cycle.name}`}
              href={`/?level=FP&family=${encodeURIComponent(hub.name)}&cycleQ=${encodeURIComponent(cycle.name)}`}
              className="glass-card rounded-xl p-4 flex items-center justify-between gap-3 group hover:border-rose-500/40"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                    {cycle.grade}
                  </span>
                  {cycle.acronym && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                      {cycle.acronym}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  {cycle.name}
                </h3>
              </div>
              <span className="shrink-0 text-xs font-bold text-primary-600 dark:text-primary-400">
                {cycle.centersCount} {cycle.centersCount === 1 ? 'centro' : 'centros'} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Centers Offering This Family */}
      <section className="mb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-5">
          Institutos y centros donde estudiar {hub.name} ({hub.centers.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hub.centers.map((center) => {
            const centerSlug = getCenterSlug(center);
            const matchingCycles = (center.fpCycles || []).filter((c) => c.family === hub.name);

            return (
              <Link
                key={center.id}
                href={`/centro/${centerSlug}`}
                className="glass-card rounded-xl p-4 flex flex-col justify-between group hover:border-amber-500/50 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 inline-flex items-center gap-1">
                      <Building className="w-3 h-3" />
                      {center.type}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-500" />
                      {formatLocationName(center.municipality)} ({formatLocationName(center.province)})
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-2">
                    {formatSchoolName(center.name)}
                  </h3>

                  <ul className="space-y-1 mb-3">
                    {matchingCycles.slice(0, 3).map((mc) => (
                      <li
                        key={`${mc.grade}-${mc.name}`}
                        className="text-xs text-gray-600 dark:text-gray-400 truncate"
                      >
                        • <strong className="text-rose-600 dark:text-rose-400">{mc.grade}:</strong> {mc.name}
                      </li>
                    ))}
                    {matchingCycles.length > 3 && (
                      <li className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                        + {matchingCycles.length - 3} ciclos más en esta familia
                      </li>
                    )}
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-slate-200/40 dark:border-white/10 flex items-center justify-between text-xs font-bold text-primary-600 dark:text-primary-400">
                  <span>Ver centro y contacto</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Other FP Families */}
      <section className="pt-8 border-t border-slate-200/50 dark:border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Otras familias profesionales de FP</h2>
          <Link href="/fp" className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline">
            Ver las 26 familias &rarr;
          </Link>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {otherFamilies.map((f) => (
            <Link
              key={f.slug}
              href={`/fp/${f.slug}`}
              className="px-3.5 py-2 rounded-xl glass-card text-xs font-bold text-gray-800 dark:text-gray-200 hover:text-rose-600 dark:hover:text-rose-400"
            >
              {f.name} ({f.centers.length})
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
