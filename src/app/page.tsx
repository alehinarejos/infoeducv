import type { Metadata } from 'next';
import Directory from '@/components/Directory';
import HomeSeoHubs from '@/components/HomeSeoHubs';
import FAQ from '@/components/FAQ';
import { getCenters } from '@/lib/api';
import { getProvinceSlug } from '@/lib/slug';
import { Center } from '@/types';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

function mapSlimCenter(c: Center): Center {
  return {
    id: c.id,
    name: c.name,
    type: c.type,
    address: c.address,
    zipCode: c.zipCode,
    municipality: c.municipality,
    province: c.province,
    phone: c.phone,
    lat: c.lat,
    lng: c.lng,
    levels: c.levels,
    url: c.url,
    hasCustomUrl: c.hasCustomUrl,
    fpCycles: c.fpCycles?.map((fp) => ({
      family: fp.family,
      grade: fp.grade,
      name: fp.name,
    })),
  };
}

export default async function Home() {
  const centers = await getCenters();

  // Select a balanced initial showcase of 24 prominent centers across Valencia (8), Alicante (8), and Castellón (8)
  const pickForProvince = (provSlug: string, count: number) => {
    const provCenters = centers.filter((c) => getProvinceSlug(c.province) === provSlug);
    const prioritized = [...provCenters].sort((a, b) => {
      const scoreA = (a.hasCustomUrl ? 2 : 0) + ((a.fpCycles?.length || 0) > 0 ? 2 : 0) + a.levels.length;
      const scoreB = (b.hasCustomUrl ? 2 : 0) + ((b.fpCycles?.length || 0) > 0 ? 2 : 0) + b.levels.length;
      return scoreB - scoreA;
    });
    return prioritized.slice(0, count).map(mapSlimCenter);
  };

  const initialCenters: Center[] = [
    ...pickForProvince('valencia', 8),
    ...pickForProvince('alicante', 8),
    ...pickForProvince('castellon', 8),
  ];

  return (
    <>
      <Directory initialCenters={initialCenters} totalCount={centers.length} />
      <HomeSeoHubs />
      <FAQ />
    </>
  );
}
