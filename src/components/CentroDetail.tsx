'use client';

import { Center } from '@/types';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Globe,
  BookOpen,
  GraduationCap,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Star,
  MessageSquare,
  Info,
  Heart,
  Scale,
  HelpCircle,
  ChevronDown,
  FileText,
} from 'lucide-react';
import MapWrapper from '@/components/MapWrapper';
import { useLanguage } from '@/context/LanguageContext';
import { useFavorites } from '@/context/FavoritesContext';
import {
  formatLocationName,
  formatSchoolName,
  getCenterSlug,
  getFpCycleAcronym,
  getFpFamilySlug,
} from '@/lib/slug';
import SocialMediaSection from '@/components/SocialMediaSection';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

interface CentroDetailProps {
  center: Center;
  relatedCenters?: Center[];
  provinceSlug?: string;
  municipalitySlug?: string;
  hasMunicipalityHub?: boolean;
  municipalityCenterCount?: number;
}

export default function CentroDetail({
  center,
  relatedCenters = [],
  provinceSlug = 'valencia',
  municipalitySlug = '',
  hasMunicipalityHub = false,
  municipalityCenterCount = 1,
}: CentroDetailProps) {
  const { t, language } = useLanguage();
  const { isFavorite, toggleFavorite, favorites, setIsComparatorOpen } = useFavorites();

  const canonicalSlug = getCenterSlug(center);
  const schoolName = formatSchoolName(center.name);
  const muniName = formatLocationName(center.municipality);
  const provinceName = formatLocationName(center.province);
  const streetAddress = formatLocationName(center.address);
  const saved = isFavorite(center.id);

  const provinceHref = `/provincia/${provinceSlug}`;
  const municipalityHref = hasMunicipalityHub
    ? `/municipio/${municipalitySlug}`
    : `${provinceHref}#muni-${municipalitySlug}`;

  const getNaturalezaBadge = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'PÚBLICO':
        return 'bg-primary-50 text-primary-700 border-primary-200 ring-1 ring-primary-100 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-800/50';
      case 'PRIVADO':
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50';
      case 'CONCERTADO':
        return 'bg-purple-50 text-purple-700 border-purple-200 ring-1 ring-purple-100 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800/50';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700';
    }
  };

  const getLocalizedType = (type: string) => {
    const upper = type?.toUpperCase();
    if (upper === 'PÚBLICO') return t.filters.public;
    if (upper === 'PRIVADO') return t.filters.private;
    if (upper === 'CONCERTADO') return t.filters.concerted;
    return type || t.centerDetail.unspecified;
  };

  const getLocalizedLevel = (level: string) => {
    if (level === 'FP') return t.levels.fp;
    if (level === 'Infantil') return t.levels.infantil;
    if (level === 'Primaria') return t.levels.primaria;
    if (level === 'ESO') return t.levels.eso;
    if (level === 'Bachillerato') return t.levels.bachillerato;
    return level;
  };

  const getLevelColor = (nivel: string) => {
    const n = nivel.toUpperCase();
    if (n.includes('BACHILLERATO') || n.includes('BATXILLERAT'))
      return 'bg-purple-600 text-white border-purple-600 shadow-sm';
    if (n.includes('FP')) return 'bg-rose-600 text-white border-rose-600 shadow-sm';
    if (n.includes('ESO') || n.includes('SECUNDARIA'))
      return 'bg-blue-600 text-white border-blue-600 shadow-sm';
    if (n.includes('PRIMARIA') || n.includes('PRIMÀRIA'))
      return 'bg-amber-500 text-white border-amber-500 shadow-sm';
    if (n.includes('INFANTIL'))
      return 'bg-emerald-500 text-white border-emerald-500 shadow-sm';
    return 'bg-primary-600 text-white border-primary-600';
  };

  const getLevelBackground = (nivel: string) => {
    const n = nivel.toUpperCase();
    if (n.includes('BACHILLERATO') || n.includes('BATXILLERAT'))
      return 'bg-purple-50 border-purple-100 dark:bg-purple-900/10 dark:border-purple-800/30';
    if (n.includes('FP'))
      return 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-800/30';
    if (n.includes('ESO') || n.includes('SECUNDARIA'))
      return 'bg-blue-50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-800/30';
    if (n.includes('PRIMARIA') || n.includes('PRIMÀRIA'))
      return 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800/30';
    if (n.includes('INFANTIL'))
      return 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/30';
    return 'bg-primary-50 border-primary-100 dark:bg-primary-900/10 dark:border-primary-800/30';
  };

  const fpFamilies = Array.from(new Set((center.fpCycles || []).map((c) => c.family)));
  const fpCount = center.fpCycles?.length || 0;
  const stagesText =
    center.levels && center.levels.length > 0
      ? center.levels.map((l) => getLocalizedLevel(l)).join(', ')
      : getLocalizedType(center.type);

  const sameAsLinks = [
    center.url,
    center.gvaUrl,
    center.socialMedia?.instagram,
    center.socialMedia?.facebook,
    center.socialMedia?.twitter,
    center.socialMedia?.linkedin,
    center.socialMedia?.youtube,
    center.socialMedia?.tiktok,
  ].filter((x): x is string => Boolean(x));

  // Schema.org: EducationalOrganization
  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${BASE_URL}/centro/${canonicalSlug}#school`,
    name: schoolName,
    identifier: center.id,
    description: `${schoolName} es un centro educativo de titularidad ${getLocalizedType(center.type).toLowerCase()} en ${muniName} (${provinceName}) que imparte ${stagesText}.`,
    inLanguage: language === 'va' ? 'ca' : language,
    image: `${BASE_URL}/api/og?title=${encodeURIComponent(schoolName)}&subtitle=${encodeURIComponent(`${muniName} (${provinceName})`)}`,
    logo: `${BASE_URL}/icon-512.png`,
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality: muniName,
      postalCode: center.zipCode,
      addressRegion: provinceName,
      addressCountry: 'ES',
    },
    telephone: center.phone || undefined,
    url: center.url || `${BASE_URL}/centro/${canonicalSlug}`,
    sameAs: sameAsLinks.length > 0 ? Array.from(new Set(sameAsLinks)) : undefined,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: center.lat,
      longitude: center.lng,
    },
  };

  // Schema.org: BreadcrumbList with real static canonical URLs
  const jsonLdBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: t.centerDetail.breadcrumbsHome,
        item: BASE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: provinceName,
        item: `${BASE_URL}${provinceHref}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: muniName,
        item: `${BASE_URL}${hasMunicipalityHub ? `/municipio/${municipalitySlug}` : provinceHref}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: schoolName,
        item: `${BASE_URL}/centro/${canonicalSlug}`,
      },
    ],
  };

  const getWebsiteTitle = () => {
    if (center.hasCustomUrl) return t.centerDetail.officialWebsite;
    if (center.type === 'Público') return t.centerDetail.gvaPortal;
    return t.centerDetail.gvaCard;
  };

  const centerFaqs = [
    {
      q: `¿Qué titularidad y código oficial tiene ${schoolName}?`,
      a: `${schoolName} es un centro docente de régimen ${getLocalizedType(center.type).toLowerCase()} inscrito en el Registro de Centros Docentes de la Generalitat Valenciana con el código oficial ${center.id}, situado en ${streetAddress} (CP ${center.zipCode}), ${muniName} (${provinceName}).`,
    },
    {
      q: `¿Qué etapas educativas se pueden estudiar en ${schoolName}?`,
      a:
        fpCount > 0
          ? `En ${schoolName} se imparten las etapas de ${stagesText}, contando con ${fpCount} ${fpCount === 1 ? 'ciclo formativo oficial' : 'ciclos formativos oficiales'} de Formación Profesional en ${fpFamilies.join(', ')}.`
          : `La oferta educativa registrada oficialmente en ${schoolName} abarca: ${stagesText}. Puedes confirmar horarios, servicios complementarios (comedor, transporte o extraescolares) y proyectos lingüísticos directamente en su web oficial o secretaría.`,
    },
    {
      q: `¿Cómo solicitar admisión y matrícula en ${schoolName}?`,
      a:
        center.type === 'Privado'
          ? `Al tratarse de un centro de titularidad privada en ${muniName}, el proceso de admisión, reserva de plaza y matriculación se gestiona directamente con la secretaría de ${schoolName}${center.phone ? ` llamando al ${center.phone}` : ''} o a través de su página web.`
          : `La solicitud de plaza escolar para centros sostenidos con fondos públicos (${getLocalizedType(center.type).toLowerCase()}) en la Comunitat Valenciana se tramita telemáticamente en el portal oficial Telematricula.es (adminova.gva.es) según el calendario anual de la Conselleria d'Educació, indicando el código de centro ${center.id}.`,
    },
  ];

  return (
    <div className="min-h-screen bg-transparent py-6 transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation & Breadcrumbs Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-700 dark:text-gray-400 dark:hover:text-primary-400 font-bold transition-colors text-sm uppercase tracking-wide cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            {t.centerDetail.backToSearch}
          </Link>

          {/* Visual Breadcrumbs pointing to indexable static hubs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400"
          >
            <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              {t.centerDetail.breadcrumbsHome}
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
            <Link
              href={provinceHref}
              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {provinceName}
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
            <Link
              href={municipalityHref}
              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {muniName}
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
            <span className="text-gray-800 dark:text-gray-200 font-bold truncate max-w-[200px] sm:max-w-xs">
              {schoolName}
            </span>
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Info */}
          <div className="lg:col-span-7 space-y-6">
            {/* Header Card */}
            <div className="glass-panel rounded-2xl p-6 md:p-8 relative">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b] rounded-t-2xl"></div>

              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1 min-w-0 pt-2">
                  <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${getNaturalezaBadge(center.type)}`}
                      >
                        {getLocalizedType(center.type)}
                      </span>
                      <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                        {t.centerDetail.code} {center.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(center.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          saved
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                            : 'bg-white/70 dark:bg-white/5 text-gray-600 dark:text-gray-300 border-slate-200 dark:border-white/10 hover:border-rose-400/50'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{saved ? 'Guardado' : 'Guardar / Comparar'}</span>
                      </button>

                      {favorites.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setIsComparatorOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-xs transition-all cursor-pointer"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>Comparar ({favorites.length})</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2 leading-tight tracking-tight">
                    {schoolName}
                  </h1>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-5">
                    {muniName} ({provinceName}) • CP {center.zipCode}
                  </p>

                  {/* Quick Action Bar above the fold */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-200/40 dark:border-white/10">
                    {center.url && (
                      <a
                        href={center.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all hover:-translate-y-0.5"
                      >
                        <Globe className="w-4 h-4" />
                        <span>{getWebsiteTitle()}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {center.phone && (
                      <a
                        href={`tel:${center.phone}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500/10 hover:bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/25 font-bold text-xs sm:text-sm transition-all"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{center.phone}</span>
                      </a>
                    )}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${schoolName}, ${streetAddress}, ${muniName}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 border border-slate-200/70 dark:border-white/10 font-bold text-xs sm:text-sm transition-all"
                    >
                      <MapPin className="w-4 h-4 text-amber-500" />
                      <span>{t.centerDetail.openInGoogleMaps}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Overview Card (Eliminates Thin Content & helps families immediately) */}
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2 rounded-lg bg-primary-500/10 text-primary-700 dark:text-primary-300">
                  <FileText className="w-4 h-4" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                  Resumen oficial de {schoolName}
                </h2>
              </div>
              <div className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                <p>
                  <strong>{schoolName}</strong> es un centro educativo de titularidad{' '}
                  <strong>{getLocalizedType(center.type).toLowerCase()}</strong> ubicado en{' '}
                  <strong>{muniName}</strong> (provincia de {provinceName}), en la dirección{' '}
                  <span className="font-medium">{streetAddress}</span> (código postal {center.zipCode}). Figura en el
                  registro oficial de la Conselleria d&apos;Educació de la Generalitat Valenciana con el código{' '}
                  <span className="font-mono font-semibold">{center.id}</span>.
                </p>
                <p>
                  Su oferta formativa autorizada comprende <strong>{stagesText}</strong>
                  {fpCount > 0
                    ? `, destacando su catálogo de Formación Profesional con ${fpCount} ${
                        fpCount === 1 ? 'ciclo formativo' : 'ciclos formativos'
                      } distribuidos en ${fpFamilies.length} ${
                        fpFamilies.length === 1 ? 'familia profesional' : 'familias profesionales'
                      } (${fpFamilies.join(', ')})`
                    : ''}
                  .{' '}
                  {center.hasCustomUrl
                    ? 'El centro dispone de portal web propio actualizado con información de secretaría, proyectos educativos y contacto directo.'
                    : 'Puedes consultar su ficha institucional en el portal educativo de la Generalitat Valenciana o contactar por vía telefónica con su secretaría.'}
                </p>
              </div>
            </section>

            {/* Mobile Interactive Map */}
            <div className="lg:hidden">
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="h-[260px] w-full relative">
                  <MapWrapper centers={[center]} />
                </div>
                <div className="p-4 flex items-center justify-between gap-3 border-t border-slate-200/40 dark:border-white/10">
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate">
                      {t.centerDetail.centerLocation}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {streetAddress}, {muniName}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${schoolName}, ${streetAddress}, ${muniName}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white text-xs font-bold shadow-sm"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {t.centerDetail.openInMaps}
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="glass-card p-4 sm:p-5 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-500/10 rounded-lg shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                      {t.centerDetail.address}
                    </h3>
                    <p className="font-bold text-gray-800 dark:text-gray-200 leading-snug text-sm">
                      {streetAddress}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {center.zipCode}, {muniName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{provinceName}</p>
                  </div>
                </div>
              </div>

              {center.phone && (
                <a href={`tel:${center.phone}`} className="glass-card p-4 sm:p-5 rounded-xl block cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 dark:border-amber-500/10 rounded-lg shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                        {t.centerDetail.phone}
                      </h3>
                      <p className="font-bold text-gray-800 dark:text-gray-200">{center.phone}</p>
                    </div>
                  </div>
                </a>
              )}

              {center.url && (
                <div className="sm:col-span-2 space-y-2">
                  <a
                    href={center.url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-card p-4 sm:p-5 rounded-xl block cursor-pointer group hover:border-primary-500/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 dark:border-indigo-500/10 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            {getWebsiteTitle()}
                          </h3>
                          {center.hasCustomUrl && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                              {t.centerDetail.ownWebsiteBadge}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-primary-600 dark:text-primary-400 truncate text-sm flex items-center gap-1.5">
                          <span>{center.url}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </p>
                      </div>
                    </div>
                  </a>

                  {center.hasCustomUrl && center.gvaUrl && center.gvaUrl !== center.url && (
                    <div className="flex justify-end pr-1">
                      <a
                        href={center.gvaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 font-semibold transition-colors cursor-pointer"
                      >
                        <span>{t.centerDetail.alsoSeeGvaCard}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Official Social Media Section */}
            <SocialMediaSection center={center} />

            {/* Educational Offer */}
            {center.levels && center.levels.length > 0 && (
              <div className="glass-panel rounded-2xl p-5 sm:p-8">
                <div className="mb-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                      <div className="p-2 bg-primary-600 text-white rounded-lg shrink-0 shadow-md">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      {t.centerDetail.educationalOffer}
                    </h2>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-500/10 rounded-full shrink-0 border border-primary-500/20 dark:border-primary-500/10">
                      <GraduationCap className="w-4 h-4 text-primary-700 dark:text-primary-300" />
                      <span className="text-sm font-bold text-primary-700 dark:text-primary-300">
                        {center.levels.length} {t.centerDetail.levelsAvailable}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 ml-12 mb-3">
                    {t.centerDetail.levelsAvailableSubtitle}
                  </p>
                </div>

                <div className="space-y-4">
                  {center.levels.map((level) => (
                    <div key={level} className={`rounded-xl border overflow-hidden ${getLevelBackground(level)}`}>
                      <div className="w-full flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getLevelColor(level)}`}
                          >
                            {getLocalizedLevel(level)}
                          </span>
                        </div>
                      </div>

                      {/* Render FP Cycles with acronyms & links to FP Family hubs */}
                      {level === 'FP' && center.fpCycles && center.fpCycles.length > 0 && (
                        <div className="px-5 pb-5 pt-2">
                          <div className="space-y-5">
                            {Array.from(new Set(center.fpCycles.map((c) => c.family))).map((family) => {
                              const famSlug = getFpFamilySlug(family);
                              return (
                                <div
                                  key={family}
                                  className="bg-white/60 dark:bg-slate-900/30 rounded-xl p-4 shadow-sm border border-slate-200/40 dark:border-white/5"
                                >
                                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/40 dark:border-white/5 pb-2 mb-3">
                                    <h3 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
                                      {family}
                                    </h3>
                                    <Link
                                      href={`/fp/${famSlug}`}
                                      className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline shrink-0 inline-flex items-center gap-1"
                                    >
                                      <span>Ver familia FP</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </Link>
                                  </div>
                                  <ul className="space-y-2">
                                    {center.fpCycles
                                      ?.filter((c) => c.family === family)
                                      .map((cycle) => {
                                        const acronym = getFpCycleAcronym(cycle.name);
                                        return (
                                          <li
                                            key={`${cycle.grade}-${cycle.name}`}
                                            className="flex items-start gap-2 text-sm"
                                          >
                                            <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 uppercase tracking-wide border border-rose-200 dark:border-rose-800/50 mt-0.5">
                                              {cycle.grade}
                                            </span>
                                            <span className="text-gray-800 dark:text-gray-200 font-medium leading-snug">
                                              {cycle.name}
                                              {acronym && (
                                                <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                                                  {acronym}
                                                </span>
                                              )}
                                            </span>
                                          </li>
                                        );
                                      })}
                                  </ul>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {level === 'Bachillerato' && (
                        <div className="px-5 pb-5 pt-2">
                          <div className="bg-white/60 dark:bg-slate-900/30 rounded-xl p-4 shadow-sm border border-slate-200/40 dark:border-white/5">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-2 text-sm flex items-center gap-2 border-b border-slate-200/30 dark:border-white/5 pb-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0"></span>
                              {t.centerDetail.modalities}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 italic">
                              {t.centerDetail.modalitiesDesc}
                            </p>
                            <ul className="space-y-2">
                              <li className="flex items-center gap-2 text-sm">
                                <span className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500 shrink-0"></span>
                                <span className="text-gray-700 dark:text-gray-300 font-medium">
                                  {t.centerDetail.scienceTech}
                                </span>
                              </li>
                              <li className="flex items-center gap-2 text-sm">
                                <span className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500 shrink-0"></span>
                                <span className="text-gray-700 dark:text-gray-300 font-medium">
                                  {t.centerDetail.humanitiesSocial}
                                </span>
                              </li>
                              <li className="flex items-center gap-2 text-sm">
                                <span className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500 shrink-0"></span>
                                <span className="text-gray-700 dark:text-gray-300 font-medium">
                                  {t.centerDetail.artsGeneral}
                                </span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      )}

                      {level === 'FP' && (!center.fpCycles || center.fpCycles.length === 0) && (
                        <div className="px-5 pb-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                            {t.centerDetail.noFpDetails}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Center-specific FAQs (Native <details>, 100% SSR indexable) */}
            <section className="glass-panel rounded-2xl p-5 sm:p-7">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Preguntas frecuentes sobre {schoolName}
                </h2>
              </div>
              <div className="space-y-3">
                {centerFaqs.map((item, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group glass-card rounded-xl px-4 py-3.5 border border-slate-200/60 dark:border-white/10"
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-sm text-gray-900 dark:text-white">
                      <span>{item.q}</span>
                      <ChevronDown className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180 shrink-0" />
                    </summary>
                    <p className="mt-2.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/40 dark:border-white/10 flex flex-wrap gap-3 text-xs font-semibold">
                <Link
                  href="/guias/admision-escolar-telematricula-gva"
                  className="text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>Guía de admisión Telematricula.es</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <Link
                  href="/guias/baremo-puntos-colegios-gva"
                  className="text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>Calcular puntos del baremo GVA</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </section>
          </div>

          {/* Right Column: Map (Desktop) */}
          <div className="hidden lg:block lg:col-span-5 relative">
            <div className="sticky top-24 space-y-4">
              <div className="glass-panel rounded-2xl overflow-hidden h-[640px] relative z-0">
                <MapWrapper centers={[center]} />
                <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white/80 dark:from-[#060814]/80 to-transparent pointer-events-none"></div>
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <div className="flex items-center justify-between p-3 rounded-xl glass-card">
                    <div className="flex items-center gap-2 pl-2">
                      <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wide">
                        {muniName}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${schoolName}, ${streetAddress}, ${muniName}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white transition-all text-xs font-bold shadow-md shadow-amber-500/20 hover:-translate-y-0.5 cursor-pointer"
                    >
                      {t.centerDetail.openInMaps}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews and Community Reputation Module */}
        <div className="mt-10 glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden animate-fade-in-up">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 rounded-t-2xl"></div>

          <div className="max-w-3xl mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-2 border border-amber-500/20">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {t.centerDetail.reviewsBadge}
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              {t.centerDetail.reviewsTitle}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {t.centerDetail.reviewsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${schoolName}, ${streetAddress}, ${muniName}`)}`}
              target="_blank"
              rel="noreferrer"
              className="glass-card p-5 rounded-xl group hover:border-amber-500/50 transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg group-hover:scale-110 transition-transform">
                    <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                    {t.centerDetail.reviewsSourceLabel} Google Maps
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {t.centerDetail.reviewsGoogleMaps}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                  {t.centerDetail.reviewsGoogleMapsDesc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/30 dark:border-white/5 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                <span>{t.centerDetail.reviewsOpenReviews}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>

            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(`opiniones ${schoolName} ${muniName}`)}`}
              target="_blank"
              rel="noreferrer"
              className="glass-card p-5 rounded-xl group hover:border-primary-500/50 transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    {t.centerDetail.reviewsSourceLabel} {t.centerDetail.reviewsSourceForums}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {t.centerDetail.reviewsSearchExperiences}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                  {t.centerDetail.reviewsSearchExperiencesDesc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/30 dark:border-white/5 flex items-center justify-between text-xs font-bold text-primary-600 dark:text-primary-400">
                <span>{t.centerDetail.reviewsSearchThreads}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>

            <a
              href={center.gvaUrl || `https://ceice.gva.es/web/centros-docentes/ficha-centro?codi=${center.id}`}
              target="_blank"
              rel="noreferrer"
              className="glass-card p-5 rounded-xl group hover:border-emerald-500/50 transition-all flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    {t.centerDetail.reviewsSourceLabel} Generalitat GVA
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {t.centerDetail.reviewsOfficialGva}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                  {t.centerDetail.reviewsOfficialGvaDesc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/30 dark:border-white/5 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>{t.centerDetail.reviewsViewOfficial}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-slate-100/70 dark:bg-white/5 border border-slate-200/50 dark:border-white/5 flex items-start gap-2.5 text-xs text-gray-500 dark:text-gray-400">
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{t.centerDetail.reviewsDisclaimer}</p>
          </div>
        </div>

        {/* SEO Circular Interlinking Section */}
        {relatedCenters.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-200/40 dark:border-white/5 animate-fade-in-up">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {t.centerDetail.relatedSchoolsTitle}{' '}
                  <span className="text-primary-600 dark:text-primary-400">{muniName}</span>
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {t.centerDetail.officialSourceNote}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={municipalityHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400 transition-colors"
                >
                  <span>
                    {t.centerDetail.viewAllInMunicipality} {muniName} ({municipalityCenterCount})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={provinceHref}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 transition-colors"
                >
                  <span>Provincia de {provinceName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedCenters.map((rel) => {
                const relSlug = getCenterSlug(rel);
                const relName = formatSchoolName(rel.name);
                const relMuni = formatLocationName(rel.municipality);
                return (
                  <Link
                    key={rel.id}
                    href={`/centro/${relSlug}`}
                    className="glass-card p-4 rounded-xl group hover:border-amber-500/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border border-slate-200/50 dark:border-white/10 bg-white/40 dark:bg-white/5 text-gray-700 dark:text-gray-300">
                          {getLocalizedType(rel.type)}
                        </span>
                        {rel.levels?.slice(0, 2).map((lvl) => (
                          <span
                            key={lvl}
                            className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-primary-500/10 text-primary-700 dark:text-primary-300"
                          >
                            {lvl}
                          </span>
                        ))}
                        {rel.hasCustomUrl && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 uppercase">
                            Web
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                        {relName}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                        {relMuni} • {formatLocationName(rel.address)}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/30 dark:border-white/5 flex items-center justify-between text-xs font-bold text-primary-600 dark:text-primary-400">
                      <span>{t.centerDetail.viewCenter}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
