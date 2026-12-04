import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  MapPin,
  Building,
  GraduationCap,
  Globe,
  Phone,
  ArrowRight,
  ChevronRight,
  Search,
  Map as MapIcon,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { getDirectoryIndexes } from '@/lib/seo';
import { formatLocationName, formatSchoolName, getCenterSlug } from '@/lib/slug';

export const dynamic = 'force-static';
export const dynamicParams = false;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

export async function generateStaticParams() {
  const { qualifiedMunicipalities } = await getDirectoryIndexes();
  return qualifiedMunicipalities.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { municipalitiesMap } = await getDirectoryIndexes();
  const muni = municipalitiesMap.get(slug);

  if (!muni || !muni.hasDedicatedHub) {
    return { title: 'Municipio no encontrado', robots: { index: false, follow: false } };
  }

  const title = `Colegios, Institutos y FP en ${muni.name} (${muni.stats.total} Centros)`;
  const description = `Listado completo de los ${muni.stats.total} centros educativos en ${muni.name} (${muni.provinceName}): ${muni.stats.publicCount} colegios e institutos públicos, ${muni.stats.concertedCount} concertados, ${muni.stats.privateCount} privados${muni.stats.fpCentersCount > 0 ? ` y ${muni.stats.fpCentersCount} centros con FP` : ''}. Direcciones, teléfonos y webs oficiales.`;

  const ogParams = new URLSearchParams({
    title: `Colegios e Institutos en ${muni.name}`,
    subtitle: `${muni.stats.total} centros educativos en ${muni.name} (${muni.provinceName})`,
    badge: `GUÍA LOCAL • ${muni.provinceName.toUpperCase()}`,
    meta: `${muni.stats.publicCount} Públicos • ${muni.stats.concertedCount} Concertados • ${muni.stats.privateCount} Privados`,
  });

  return {
    title,
    description,
    keywords: [
      `colegios en ${muni.name}`,
      `institutos en ${muni.name}`,
      `colegios públicos ${muni.name}`,
      `colegios concertados ${muni.name}`,
      `colegios privados ${muni.name}`,
      ...(muni.stats.fpCentersCount > 0 ? [`fp ${muni.name}`, `formación profesional ${muni.name}`] : []),
      `educación infantil ${muni.name}`,
      `bachillerato ${muni.name}`,
    ],
    alternates: {
      canonical: `/municipio/${muni.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/municipio/${muni.slug}`,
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

export default async function MunicipalityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { municipalitiesMap, provincesMap } = await getDirectoryIndexes();
  const muni = municipalitiesMap.get(slug);

  if (!muni || !muni.hasDedicatedHub) {
    notFound();
  }

  const provinceHub = provincesMap.get(muni.provinceSlug as 'valencia' | 'alicante' | 'castellon');
  const nearbyMunis = (provinceHub?.majorMunicipalities || [])
    .filter((m) => m.slug !== muni.slug)
    .slice(0, 12);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: `Provincia de ${muni.provinceName}`,
        item: `${BASE_URL}/provincia/${muni.provinceSlug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: muni.name,
        item: `${BASE_URL}/municipio/${muni.slug}`,
      },
    ],
  };

  const localFaqs = [
    {
      q: `¿Cuántos colegios e institutos hay en ${muni.name}?`,
      a: `Actualmente existen ${muni.stats.total} centros educativos registrados oficialmente en ${muni.name} (${muni.provinceName}): ${muni.stats.publicCount} centros públicos de la Generalitat Valenciana, ${muni.stats.concertedCount} centros privados concertados y ${muni.stats.privateCount} centros privados.`,
    },
    {
      q: `¿Dónde estudiar ESO, Bachillerato o FP en ${muni.name}?`,
      a:
        muni.stats.fpCentersCount > 0 || muni.stats.bachilleratoCount > 0
          ? `En ${muni.name} dispones de ${muni.stats.bachilleratoCount} centros que imparten Bachillerato y ${muni.stats.fpCentersCount} centros con ciclos formativos oficiales de Formación Profesional (FP). Puedes consultar los ciclos exactos entrando en la ficha de cada instituto o centro integrado.`
          : `En el listado superior puedes revisar las etapas autorizadas en cada centro de ${muni.name} o consultar la provincia de ${muni.provinceName} para ver los institutos comarcales de referencia.`,
    },
    {
      q: `¿Cómo solicitar admisión escolar en ${muni.name}?`,
      a: `Para los colegios públicos y concertados de ${muni.name}, el proceso anual de admisión y matrícula se realiza en la plataforma oficial Telematricula.es de la Conselleria d'Educació, donde la proximidad del domicilio familiar o lugar de trabajo en ${muni.name} otorga puntos clave en el baremo.`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link
          href={`/provincia/${muni.provinceSlug}`}
          className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          {muni.provinceName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">{muni.name}</span>
      </nav>

      {/* Header */}
      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-3 border border-amber-500/20">
          <MapPin className="w-3.5 h-3.5" />
          <span>Guía Educativa Municipal • {muni.provinceName}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
          Colegios, Institutos y FP en{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#e59829] dark:from-primary-400 dark:to-amber-400">
            {muni.name}
          </span>
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed mb-6">
          Explora la oferta educativa oficial de <strong>{muni.name}</strong> ({muni.provinceName}):{' '}
          <strong>{muni.stats.total} centros docentes</strong> entre escuelas infantiles, colegios de Infantil y
          Primaria ({muni.stats.infantilPrimariaCount}), institutos con Bachillerato ({muni.stats.bachilleratoCount})
          {muni.stats.fpCentersCount > 0
            ? ` y ${muni.stats.fpCentersCount} centros de Formación Profesional`
            : ''}
          . Consulta su dirección exacta, teléfono y accede sin intermediarios a su web oficial.
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-gray-900 dark:text-white">{muni.stats.total}</div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Centros
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-primary-600 dark:text-primary-400">
              {muni.stats.publicCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Públicos
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-purple-600 dark:text-purple-400">
              {muni.stats.concertedCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Concertados
            </div>
          </div>
          <div className="glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {muni.stats.privateCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Privados
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 glass-card rounded-xl p-3.5 text-center">
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {muni.stats.fpCentersCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Con FP
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/?q=${encodeURIComponent(muni.name)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:-translate-y-0.5 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Filtrar por etapa o ciclo en {muni.name}</span>
          </Link>
          <Link
            href={`/?q=${encodeURIComponent(muni.name)}&view=map`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 dark:bg-white/10 text-gray-800 dark:text-white border border-slate-200 dark:border-white/10 font-bold text-xs sm:text-sm hover:-translate-y-0.5 transition-all"
          >
            <MapIcon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span>Ver mapa de centros en {muni.name}</span>
          </Link>
        </div>
      </header>

      {/* Complete List of Centers in Municipality */}
      <section className="mb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-5">
          Todos los centros educativos en {muni.name} ({muni.centers.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {muni.centers.map((center) => {
            const centerSlug = getCenterSlug(center);
            const schoolName = formatSchoolName(center.name);
            const fpCyclesCount = center.fpCycles?.length || 0;

            return (
              <article
                key={center.id}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group"
              >
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 inline-flex items-center gap-1">
                      <Building className="w-3 h-3" />
                      {center.type}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">Cód. {center.id}</span>
                  </div>

                  <h3 className="text-lg font-black text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug mb-2">
                    <Link href={`/centro/${centerSlug}`}>{schoolName}</Link>
                  </h3>

                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>
                      {formatLocationName(center.address)} ({center.zipCode})
                    </span>
                  </p>

                  {center.levels.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {center.levels.map((lvl) => (
                        <span
                          key={lvl}
                          className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20"
                        >
                          {lvl}
                        </span>
                      ))}
                      {fpCyclesCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                          {fpCyclesCount} ciclos FP
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200/40 dark:border-white/10 flex items-center justify-between gap-2">
                  <Link
                    href={`/centro/${centerSlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
                    <span>Ver ficha completa</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <div className="flex items-center gap-2">
                    {center.phone && (
                      <a
                        href={`tel:${center.phone}`}
                        title={`Llamar a ${schoolName}`}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:text-primary-600"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {center.url && (
                      <a
                        href={center.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`Web de ${schoolName}`}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:text-amber-600"
                      >
                        <Globe className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Local FAQs */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 mb-12">
        <div className="flex items-center gap-2.5 mb-4">
          <HelpCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Preguntas frecuentes sobre colegios e institutos en {muni.name}
          </h2>
        </div>
        <div className="space-y-3">
          {localFaqs.map((faq, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group glass-card rounded-xl px-4 py-3.5 border border-slate-200/60 dark:border-white/10"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-sm text-gray-900 dark:text-white">
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180 shrink-0" />
              </summary>
              <p className="mt-2.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Other Municipalities in Province */}
      {nearbyMunis.length > 0 && (
        <section className="pt-8 border-t border-slate-200/50 dark:border-white/10">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-500" />
              <span>Otros municipios destacados en la provincia de {muni.provinceName}</span>
            </h2>
            <Link
              href={`/provincia/${muni.provinceSlug}`}
              className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
            >
              Ver toda la provincia de {muni.provinceName} &rarr;
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {nearbyMunis.map((other) => (
              <Link
                key={other.slug}
                href={`/municipio/${other.slug}`}
                className="px-3.5 py-2 rounded-xl glass-card text-xs font-bold text-gray-800 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400"
              >
                {other.name} ({other.stats.total})
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
