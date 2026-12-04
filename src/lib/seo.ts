import { cache } from 'react';
import { Center } from '@/types';
import { getCenters } from '@/lib/api';
import {
  formatLocationName,
  formatSchoolName,
  getFpCycleAcronym,
  getFpFamilySlug,
  getMunicipalitySlug,
  getProvinceSlug,
} from '@/lib/slug';

export const MIN_CENTERS_FOR_MUNI_HUB = 5;

export interface MunicipalityHub {
  slug: string;
  name: string;
  rawName: string;
  provinceSlug: string;
  provinceName: string;
  rawProvince: string;
  centers: Center[];
  hasDedicatedHub: boolean;
  stats: {
    total: number;
    publicCount: number;
    concertedCount: number;
    privateCount: number;
    fpCentersCount: number;
    bachilleratoCount: number;
    infantilPrimariaCount: number;
  };
}

export interface ProvinceHub {
  slug: 'valencia' | 'alicante' | 'castellon';
  name: string;
  bilingualName: string;
  rawProvince: string;
  centers: Center[];
  majorMunicipalities: MunicipalityHub[];
  minorMunicipalities: MunicipalityHub[];
  stats: {
    total: number;
    publicCount: number;
    concertedCount: number;
    privateCount: number;
    fpCentersCount: number;
    municipalitiesCount: number;
  };
}

export interface FpCycleSummary {
  name: string;
  grade: string;
  acronym: string | null;
  centersCount: number;
}

export interface FpFamilyHub {
  slug: string;
  name: string;
  centers: Center[];
  cycles: FpCycleSummary[];
  byProvince: {
    valencia: number;
    alicante: number;
    castellon: number;
  };
}

const PROVINCE_META: Record<
  'valencia' | 'alicante' | 'castellon',
  { name: string; bilingualName: string; rawProvince: string }
> = {
  valencia: {
    name: 'Valencia',
    bilingualName: 'Valencia / València',
    rawProvince: 'VALENCIA/VALÈNCIA',
  },
  alicante: {
    name: 'Alicante',
    bilingualName: 'Alicante / Alacant',
    rawProvince: 'ALICANTE/ALACANT',
  },
  castellon: {
    name: 'Castellón',
    bilingualName: 'Castellón / Castelló',
    rawProvince: 'CASTELLÓN/CASTELLÓ',
  },
};

function computeStats(centers: Center[]) {
  let publicCount = 0;
  let concertedCount = 0;
  let privateCount = 0;
  let fpCentersCount = 0;
  let bachilleratoCount = 0;
  let infantilPrimariaCount = 0;

  for (const c of centers) {
    const t = c.type?.toUpperCase();
    if (t === 'PÚBLICO') publicCount++;
    else if (t === 'CONCERTADO') concertedCount++;
    else if (t === 'PRIVADO') privateCount++;

    if (c.levels?.includes('FP') || (c.fpCycles && c.fpCycles.length > 0)) fpCentersCount++;
    if (c.levels?.includes('Bachillerato')) bachilleratoCount++;
    if (c.levels?.includes('Infantil') || c.levels?.includes('Primaria')) infantilPrimariaCount++;
  }

  return {
    total: centers.length,
    publicCount,
    concertedCount,
    privateCount,
    fpCentersCount,
    bachilleratoCount,
    infantilPrimariaCount,
  };
}

export const getDirectoryIndexes = cache(async () => {
  const centers = await getCenters();

  // 1. Group municipalities by canonical slug
  const muniGroups = new Map<string, Center[]>();
  for (const center of centers) {
    const slug = getMunicipalitySlug(center.municipality);
    if (!slug) continue;
    const list = muniGroups.get(slug);
    if (list) list.push(center);
    else muniGroups.set(slug, [center]);
  }

  const municipalitiesMap = new Map<string, MunicipalityHub>();
  for (const [slug, muniCenters] of muniGroups.entries()) {
    // Pick dominant province in case of GVA dataset anomalies (e.g. Puçol)
    const provCounts = new Map<string, number>();
    for (const c of muniCenters) {
      provCounts.set(c.province, (provCounts.get(c.province) || 0) + 1);
    }
    let dominantRawProv = muniCenters[0].province;
    let maxCount = 0;
    for (const [p, count] of provCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        dominantRawProv = p;
      }
    }

    const pSlug = (getProvinceSlug(dominantRawProv) || 'valencia') as 'valencia' | 'alicante' | 'castellon';
    const pMeta = PROVINCE_META[pSlug] || PROVINCE_META.valencia;
    const sortedCenters = [...muniCenters].sort((a, b) =>
      formatSchoolName(a.name).localeCompare(formatSchoolName(b.name), 'es')
    );

    municipalitiesMap.set(slug, {
      slug,
      name: formatLocationName(muniCenters[0].municipality),
      rawName: muniCenters[0].municipality,
      provinceSlug: pSlug,
      provinceName: pMeta.name,
      rawProvince: pMeta.rawProvince,
      centers: sortedCenters,
      hasDedicatedHub: sortedCenters.length >= MIN_CENTERS_FOR_MUNI_HUB,
      stats: computeStats(sortedCenters),
    });
  }

  // 2. Build Province hubs
  const provincesMap = new Map<'valencia' | 'alicante' | 'castellon', ProvinceHub>();
  for (const pSlug of ['valencia', 'alicante', 'castellon'] as const) {
    const meta = PROVINCE_META[pSlug];
    const provCenters = centers.filter((c) => getProvinceSlug(c.province) === pSlug);
    const provMunis = Array.from(municipalitiesMap.values()).filter((m) => m.provinceSlug === pSlug);

    const majorMunicipalities = provMunis
      .filter((m) => m.hasDedicatedHub)
      .sort((a, b) => b.centers.length - a.centers.length);

    const minorMunicipalities = provMunis
      .filter((m) => !m.hasDedicatedHub)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));

    const baseStats = computeStats(provCenters);

    provincesMap.set(pSlug, {
      slug: pSlug,
      name: meta.name,
      bilingualName: meta.bilingualName,
      rawProvince: meta.rawProvince,
      centers: provCenters,
      majorMunicipalities,
      minorMunicipalities,
      stats: {
        total: baseStats.total,
        publicCount: baseStats.publicCount,
        concertedCount: baseStats.concertedCount,
        privateCount: baseStats.privateCount,
        fpCentersCount: baseStats.fpCentersCount,
        municipalitiesCount: provMunis.length,
      },
    });
  }

  // 3. Build FP Family hubs
  const familyCentersMap = new Map<string, { name: string; centers: Map<string, Center>; cycles: Map<string, FpCycleSummary> }>();
  for (const center of centers) {
    if (!center.fpCycles || center.fpCycles.length === 0) continue;
    for (const cycle of center.fpCycles) {
      if (!cycle.family) continue;
      const famSlug = getFpFamilySlug(cycle.family);
      let entry = familyCentersMap.get(famSlug);
      if (!entry) {
        entry = {
          name: cycle.family,
          centers: new Map(),
          cycles: new Map(),
        };
        familyCentersMap.set(famSlug, entry);
      }
      entry.centers.set(center.id, center);
      const cycleKey = `${cycle.grade}|${cycle.name}`;
      const existingCycle = entry.cycles.get(cycleKey);
      if (existingCycle) {
        existingCycle.centersCount++;
      } else {
        entry.cycles.set(cycleKey, {
          name: cycle.name,
          grade: cycle.grade,
          acronym: getFpCycleAcronym(cycle.name),
          centersCount: 1,
        });
      }
    }
  }

  const fpFamiliesMap = new Map<string, FpFamilyHub>();
  const gradeOrder: Record<string, number> = {
    'Grado Superior': 1,
    'Grado Medio': 2,
    'FP Básica': 3,
  };

  for (const [slug, data] of familyCentersMap.entries()) {
    const famCenters = Array.from(data.centers.values()).sort((a, b) =>
      formatLocationName(a.municipality).localeCompare(formatLocationName(b.municipality), 'es')
    );
    const byProvince = { valencia: 0, alicante: 0, castellon: 0 };
    for (const c of famCenters) {
      const ps = getProvinceSlug(c.province);
      if (ps === 'valencia' || ps === 'alicante' || ps === 'castellon') {
        byProvince[ps]++;
      }
    }

    const sortedCycles = Array.from(data.cycles.values()).sort((a, b) => {
      const oa = gradeOrder[a.grade] || 9;
      const ob = gradeOrder[b.grade] || 9;
      if (oa !== ob) return oa - ob;
      return b.centersCount - a.centersCount;
    });

    fpFamiliesMap.set(slug, {
      slug,
      name: data.name,
      centers: famCenters,
      cycles: sortedCycles,
      byProvince,
    });
  }

  const qualifiedMunicipalities = Array.from(municipalitiesMap.values())
    .filter((m) => m.hasDedicatedHub)
    .sort((a, b) => b.centers.length - a.centers.length);

  const fpFamiliesList = Array.from(fpFamiliesMap.values()).sort(
    (a, b) => b.centers.length - a.centers.length
  );

  return {
    provincesMap,
    provincesList: Array.from(provincesMap.values()),
    municipalitiesMap,
    qualifiedMunicipalities,
    fpFamiliesMap,
    fpFamiliesList,
  };
});

/**
 * Circular ring interlinking algorithm: guarantees EVERY center in a municipality/province
 * receives incoming internal links instead of always pointing to `.slice(0, 4)`.
 */
export function getCircularRelatedCenters(
  current: Center,
  allCenters: Center[],
  limit = 6
): Center[] {
  const muniSlug = getMunicipalitySlug(current.municipality);
  const sameMuni = allCenters
    .filter((c) => getMunicipalitySlug(c.municipality) === muniSlug)
    .sort((a, b) => a.id.localeCompare(b.id));

  const selected = new Map<string, Center>();
  const myMuniIdx = sameMuni.findIndex((c) => c.id === current.id);

  if (sameMuni.length > 1 && myMuniIdx !== -1) {
    // Next neighbors in circular municipality ring
    for (let offset = 1; offset < sameMuni.length && selected.size < limit; offset++) {
      const candidate = sameMuni[(myMuniIdx + offset) % sameMuni.length];
      if (candidate.id !== current.id) {
        selected.set(candidate.id, candidate);
      }
      if (selected.size >= 4 && offset >= 4) break;
    }

    // Also include up to 2 centers in the same municipality sharing primary educational stage
    if (selected.size < limit && current.levels.length > 0) {
      const primaryLevel = current.levels[current.levels.length - 1];
      const sameStage = sameMuni.filter((c) => c.levels.includes(primaryLevel));
      const stageIdx = sameStage.findIndex((c) => c.id === current.id);
      if (sameStage.length > 1 && stageIdx !== -1) {
        for (let offset = 1; offset < sameStage.length && selected.size < limit; offset++) {
          const candidate = sameStage[(stageIdx + offset) % sameStage.length];
          if (candidate.id !== current.id) {
            selected.set(candidate.id, candidate);
          }
        }
      }
    }
  }

  // Supplement from circular province ring if municipality has few schools
  if (selected.size < limit) {
    const provSlug = getProvinceSlug(current.province);
    const sameProv = allCenters
      .filter((c) => getProvinceSlug(c.province) === provSlug)
      .sort((a, b) => a.id.localeCompare(b.id));
    const provIdx = sameProv.findIndex((c) => c.id === current.id);

    if (sameProv.length > 1 && provIdx !== -1) {
      for (let offset = 1; offset < sameProv.length && selected.size < limit; offset++) {
        const candidate = sameProv[(provIdx + offset) % sameProv.length];
        if (candidate.id !== current.id && !selected.has(candidate.id)) {
          selected.set(candidate.id, candidate);
        }
      }
    }
  }

  return Array.from(selected.values()).slice(0, limit);
}
