import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MapPin,
  Building2,
  GraduationCap,
  ArrowRight,
  ChevronRight,
  Search,
  Map as MapIcon,
} from 'lucide-react';
import { getDirectoryIndexes } from '@/lib/seo';
import { formatLocationName, formatSchoolName, getCenterSlug } from '@/lib/slug';

export const dynamic = 'force-static';
export const dynamicParams = false;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

export async function generateStaticParams() {
  return [{ slug: 'valencia' }, { slug: 'alicante' }, { slug: 'castellon' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { provincesMap } = await getDirectoryIndexes();
  const hub = provincesMap.get(slug as 'valencia' | 'alicante' | 'castellon');

  if (!hub) {
    return { title: 'Provincia no encontrada', robots: { index: false, follow: false } };
  }

  const title = `Colegios, Institutos y FP en ${hub.name} (${hub.stats.total} Centros)`;
  const description = `Directorio completo de los ${hub.stats.total} centros educativos en la provincia de ${hub.name}: ${hub.stats.publicCount} públicos, ${hub.stats.concertedCount} concertados, ${hub.stats.privateCount} privados y ${hub.stats.fpCentersCount} centros de FP en ${hub.stats.municipalitiesCount} municipios.`;

  const ogParams = new URLSearchParams({
    title: `Centros Educativos en ${hub.name}`,
    subtitle: `${hub.stats.total} colegios, institutos y centros de FP en ${hub.stats.municipalitiesCount} municipios`,
    badge: `PROVINCIA DE ${hub.name.toUpperCase()}`,
    meta: `${hub.stats.publicCount} Públicos • ${hub.stats.concertedCount} Concertados • ${hub.stats.privateCount} Privados`,
  });

  return {
    title,
    description,
    alternates: {
      canonical: `/provincia/${hub.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/provincia/${hub.slug}`,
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

export default async function ProvincePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { provincesMap, provincesList } = await getDirectoryIndexes();
  const hub = provincesMap.get(slug as 'valencia' | 'alicante' | 'castellon');

  if (!hub) {
    notFound();
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: `Provincia de ${hub.name}`,
        item: `${BASE_URL}/provincia/${hub.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">Provincia de {hub.name}</span>
      </nav>

      {/* Hero Header */}
      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-wider mb-3 border border-primary-500/20">
          <MapPin className="w-3.5 h-3.5" />
          <span>Directorio Provincial Oficial • {hub.bilingualName}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
          Colegios, Institutos y FP en la provincia de{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#e59829] dark:from-primary-400 dark:to-amber-400">
            {hub.name}
          </span>
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed mb-6">
          Consulta los <strong>{hub.stats.total} centros docentes</strong> inscritos en el registro oficial de la
          Generalitat Valenciana en los <strong>{hub.stats.municipalitiesCount} municipios</strong> de {hub.name}.
          Explora por localidad para ver colegios de Educación Infantil y Primaria (CEIP), Institutos de ESO y
          Bachillerato (IES), centros concertados, privados y toda la oferta de Formación Profesional.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-gray-900 dark:text-white">{hub.stats.total}</div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Centros
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-primary-600 dark:text-primary-400">
              {hub.stats.publicCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Públicos
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-purple-600 dark:text-purple-400">
              {hub.stats.concertedCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Concertados
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {hub.stats.privateCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Privados
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {hub.stats.fpCentersCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Con Ciclos FP
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/?prov=${encodeURIComponent(hub.rawProvince)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Filtrar interactivamente en {hub.name}</span>
          </Link>
          <Link
            href={`/?prov=${encodeURIComponent(hub.rawProvince)}&view=map`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 dark:bg-white/10 text-gray-800 dark:text-white border border-slate-200 dark:border-white/10 font-bold text-xs sm:text-sm hover:-translate-y-0.5 transition-all"
          >
            <MapIcon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span>Ver mapa provincial de {hub.name}</span>
          </Link>
        </div>
      </header>

      {/* Major Municipalities Grid */}
      <section className="mb-12">
        <div className="mb-5">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Principales municipios de {hub.name}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Selecciona una localidad para explorar todos sus colegios públicos, concertados, privados e institutos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {hub.majorMunicipalities.map((muni) => (
            <Link
              key={muni.slug}
              href={`/municipio/${muni.slug}`}
              className="glass-card rounded-xl p-4 flex items-center justify-between gap-3 group hover:border-amber-500/50 transition-all"
            >
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                  {muni.name}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {muni.stats.total} centros
                  {muni.stats.fpCentersCount > 0 ? ` • ${muni.stats.fpCentersCount} con FP` : ''}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Smaller Municipalities Direct School Directory (Guarantees 0 Orphan Pages!) */}
      {hub.minorMunicipalities.length > 0 && (
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Centros educativos en otras localidades de {hub.name} (A–Z)
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Acceso directo a colegios rurales agrupados (CRA), escuelas infantiles y colegios públicos en municipios de menor población.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hub.minorMunicipalities.map((muni) => (
              <div
                key={muni.slug}
                id={`muni-${muni.slug}`}
                className="glass-panel rounded-xl p-4 scroll-mt-24"
              >
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-white/10 pb-2 mb-2.5">
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 shrink-0" />
                    <span>{muni.name}</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    {muni.centers.length} {muni.centers.length === 1 ? 'centro' : 'centros'}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {muni.centers.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/centro/${getCenterSlug(c)}`}
                        className="text-xs sm:text-sm font-medium text-primary-700 dark:text-primary-300 hover:text-amber-600 dark:hover:text-amber-400 hover:underline flex items-center justify-between gap-2 py-0.5"
                      >
                        <span className="truncate">{formatSchoolName(c.name)}</span>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {c.levels[0] || formatLocationName(c.type)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Other Provinces Cross-links */}
      <section className="pt-8 border-t border-slate-200/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-200">
          <GraduationCap className="w-4 h-4 text-amber-500" />
          <span>Explorar otras provincias de la Comunitat Valenciana:</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {provincesList
            .filter((p) => p.slug !== hub.slug)
            .map((p) => (
              <Link
                key={p.slug}
                href={`/provincia/${p.slug}`}
                className="px-4 py-2 rounded-xl glass-card text-xs font-bold text-primary-700 dark:text-primary-300 hover:border-amber-500/50"
              >
                Provincia de {p.name} ({p.stats.total} centros)
              </Link>
            ))}
          <Link
            href="/fp"
            className="px-4 py-2 rounded-xl glass-card text-xs font-bold text-rose-600 dark:text-rose-400 hover:border-rose-500/50"
          >
            Catálogo FP Comunitat Valenciana &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
