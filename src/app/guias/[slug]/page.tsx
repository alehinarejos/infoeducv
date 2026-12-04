import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Clock, ChevronRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PRACTICAL_GUIDES } from '@/data/guides';

export const dynamic = 'force-static';
export const dynamicParams = false;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://infoeducv.vercel.app';

export function generateStaticParams() {
  return PRACTICAL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = PRACTICAL_GUIDES.find((g) => g.slug === slug);

  if (!guide) {
    return { title: 'Guía no encontrada', robots: { index: false, follow: false } };
  }

  const ogParams = new URLSearchParams({
    title: guide.metaTitle,
    subtitle: guide.description,
    badge: guide.badge.toUpperCase(),
    meta: `${guide.readingTime} • Orientación Educativa GVA`,
  });

  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: {
      canonical: `/guias/${guide.slug}`,
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `/guias/${guide.slug}`,
      type: 'article',
      images: [{ url: `/api/og?${ogParams.toString()}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.metaTitle,
      description: guide.description,
      images: [`/api/og?${ogParams.toString()}`],
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = PRACTICAL_GUIDES.find((g) => g.slug === slug);

  if (!guide) {
    notFound();
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        dateModified: guide.updatedAt,
        datePublished: guide.updatedAt,
        inLanguage: 'es-ES',
        author: {
          '@type': 'Organization',
          name: 'InfoEdu CV',
          url: BASE_URL,
        },
        publisher: {
          '@id': `${BASE_URL}/#organization`,
        },
        mainEntityOfPage: `${BASE_URL}/guias/${guide.slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Guías Educativas', item: `${BASE_URL}/guias` },
          { '@type': 'ListItem', position: 3, name: guide.badge, item: `${BASE_URL}/guias/${guide.slug}` },
        ],
      },
    ],
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link href="/guias" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          Guías Educativas
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-bold">{guide.badge}</span>
      </nav>

      <header className="glass-panel rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />

        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/25">
            <BookOpen className="w-3.5 h-3.5" />
            {guide.badge}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
            <Clock className="w-3.5 h-3.5" />
            {guide.readingTime}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-4">
          {guide.title}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
          {guide.description}
        </p>
      </header>

      <div className="space-y-6">
        {guide.sections.map((sec, idx) => (
          <section key={idx} className="glass-panel rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">
              {sec.heading}
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
            {sec.bullets && (
              <ul className="mt-4 space-y-2.5">
                {sec.bullets.map((b, bIdx) => (
                  <li
                    key={bIdx}
                    className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Related Resources */}
      <aside className="mt-10 glass-panel rounded-2xl p-6 sm:p-8">
        <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4">
          Recursos y directorios relacionados
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {guide.relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="glass-card rounded-xl p-4 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-primary-700 dark:text-primary-300 hover:text-amber-600 dark:hover:text-amber-400"
            >
              <span>{link.label}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          ))}
        </div>
      </aside>
    </article>
  );
}
