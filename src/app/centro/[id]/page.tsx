import { notFound, permanentRedirect } from 'next/navigation';
import { Metadata } from 'next';
import { getCenters } from '@/lib/api';
import CentroDetail from '@/components/CentroDetail';
import {
  extractIdFromSlug,
  formatLocationName,
  formatSchoolName,
  getCenterSlug,
  getFpCycleAcronym,
  getMunicipalitySlug,
  getProvinceSlug,
} from '@/lib/slug';
import { getCircularRelatedCenters, getDirectoryIndexes } from '@/lib/seo';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  const centers = await getCenters();
  return centers.map((center) => ({
    id: getCenterSlug(center),
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: slugOrId } = await params;
  const rawId = extractIdFromSlug(slugOrId);
  const centers = await getCenters();
  const center = centers.find((c) => c.id === rawId);

  if (!center) {
    return {
      title: 'Centro no encontrado',
      robots: { index: false, follow: false },
    };
  }

  const canonicalSlug = getCenterSlug(center);
  const schoolName = formatSchoolName(center.name);
  const muniName = formatLocationName(center.municipality);
  const provinceClean = formatLocationName(center.province);

  const hasFp = center.levels?.includes('FP') || (center.fpCycles && center.fpCycles.length > 0);
  const hasBach = center.levels?.includes('Bachillerato');

  let keyOffer = '';
  if (hasFp && hasBach) {
    keyOffer = 'FP y Bachillerato';
  } else if (hasFp) {
    const cycleCount = center.fpCycles?.length || 0;
    keyOffer = cycleCount > 0 ? `${cycleCount} Ciclos FP` : 'Formación Profesional';
  } else if (hasBach) {
    keyOffer = 'ESO y Bachillerato';
  } else if (center.levels && center.levels.length > 0) {
    keyOffer = center.levels.join(' y ');
  } else {
    keyOffer = `Centro ${center.type}`;
  }

  const title = `${schoolName} en ${muniName} | ${keyOffer}, Teléfono y Web`;

  const acronyms = Array.from(
    new Set(
      (center.fpCycles || [])
        .map((c) => getFpCycleAcronym(c.name))
        .filter((a): a is string => Boolean(a))
    )
  ).slice(0, 4);

  const fpDetailStr =
    center.fpCycles && center.fpCycles.length > 0
      ? ` con ${center.fpCycles.length} ciclos de FP${acronyms.length > 0 ? ` (${acronyms.join(', ')})` : ''}`
      : '';
  const stagesStr = center.levels && center.levels.length > 0 ? center.levels.join(', ') : center.type;
  const addressStr = formatLocationName(center.address);

  const description = `Ficha completa de ${schoolName} (centro ${center.type.toLowerCase()}, cód. ${center.id}) en ${muniName}, ${provinceClean}: etapas (${stagesStr})${fpDetailStr}, dirección (${addressStr}), teléfono, opiniones y acceso directo a su web oficial.`;

  const ogSearch = new URLSearchParams({
    title: schoolName,
    subtitle: `${muniName} (${provinceClean}) • ${stagesStr}${fpDetailStr}`,
    badge: `CENTRO ${center.type.toUpperCase()} • CÓD. ${center.id}`,
    meta: addressStr ? `${addressStr} • CP ${center.zipCode}` : `${muniName}, ${provinceClean}`,
  });
  const ogImageUrl = `/api/og?${ogSearch.toString()}`;

  return {
    title,
    description,
    keywords: [
      schoolName,
      `colegio ${schoolName}`,
      `instituto ${schoolName}`,
      `${schoolName} ${muniName}`,
      `opiniones ${schoolName}`,
      `teléfono ${schoolName}`,
      `colegios en ${muniName}`,
      `institutos en ${muniName}`,
      ...(hasFp ? [`fp en ${muniName}`, ...acronyms.map((a) => `${a} ${muniName}`)] : []),
      `código centro ${center.id}`,
      provinceClean,
    ],
    openGraph: {
      title: `${schoolName} (${muniName}) - Oferta Educativa, Mapa y Contacto`,
      description,
      type: 'website',
      locale: 'es_ES',
      url: `/centro/${canonicalSlug}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${schoolName} en ${muniName} - InfoEdu CV`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${schoolName} (${muniName}) | InfoEdu CV`,
      description,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: `/centro/${canonicalSlug}`,
    },
  };
}

export default async function CentroPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: slugOrId } = await params;
  const rawId = extractIdFromSlug(slugOrId);
  const [centers, indexes] = await Promise.all([getCenters(), getDirectoryIndexes()]);
  const center = centers.find((c) => c.id === rawId);

  if (!center) {
    notFound();
  }

  const canonicalSlug = getCenterSlug(center);

  if (slugOrId !== canonicalSlug) {
    permanentRedirect(`/centro/${canonicalSlug}`);
  }

  const relatedCenters = getCircularRelatedCenters(center, centers, 6);
  const muniSlug = getMunicipalitySlug(center.municipality);
  const muniHub = indexes.municipalitiesMap.get(muniSlug);
  const provinceSlug = getProvinceSlug(center.province);

  return (
    <CentroDetail
      center={center}
      relatedCenters={relatedCenters}
      provinceSlug={provinceSlug}
      municipalitySlug={muniSlug}
      hasMunicipalityHub={Boolean(muniHub?.hasDedicatedHub)}
      municipalityCenterCount={muniHub?.centers.length || 1}
    />
  );
}
