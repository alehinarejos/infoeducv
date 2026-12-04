import { MetadataRoute } from 'next';
import { getCenters } from '@/lib/api';
import { getCenterSlug } from '@/lib/slug';
import { getDirectoryIndexes } from '@/lib/seo';
import { PRACTICAL_GUIDES } from '@/data/guides';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';
  const lastMod = new Date('2026-12-04');

  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: lastMod,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/fp`,
      lastModified: lastMod,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/guias`,
      lastModified: lastMod,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    ...PRACTICAL_GUIDES.map((g) => ({
      url: `${baseUrl}/guias/${g.slug}`,
      lastModified: lastMod,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    {
      url: `${baseUrl}/aviso-legal`,
      lastModified: lastMod,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacidad`,
      lastModified: lastMod,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/cookies`,
      lastModified: lastMod,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  try {
    const [centers, indexes] = await Promise.all([getCenters(), getDirectoryIndexes()]);

    const provinceEntries: MetadataRoute.Sitemap = indexes.provincesList.map((p) => ({
      url: `${baseUrl}/provincia/${p.slug}`,
      lastModified: lastMod,
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

    const municipalityEntries: MetadataRoute.Sitemap = indexes.qualifiedMunicipalities.map((m) => ({
      url: `${baseUrl}/municipio/${m.slug}`,
      lastModified: lastMod,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    const fpFamilyEntries: MetadataRoute.Sitemap = indexes.fpFamiliesList.map((f) => ({
      url: `${baseUrl}/fp/${f.slug}`,
      lastModified: lastMod,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    const centerEntries: MetadataRoute.Sitemap = centers.map((center) => ({
      url: `${baseUrl}/centro/${getCenterSlug(center)}`,
      lastModified: lastMod,
      changeFrequency: 'monthly',
      priority: 0.75,
    }));

    return [
      ...coreEntries,
      ...provinceEntries,
      ...municipalityEntries,
      ...fpFamilyEntries,
      ...centerEntries,
    ];
  } catch (error) {
    console.error('Error al generar el sitemap:', error);
    return coreEntries;
  }
}
