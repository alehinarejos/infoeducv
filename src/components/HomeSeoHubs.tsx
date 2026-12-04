import Link from 'next/link';
import { MapPin, GraduationCap, BookOpen, ArrowRight, Building2 } from 'lucide-react';
import { getDirectoryIndexes } from '@/lib/seo';
import { PRACTICAL_GUIDES } from '@/data/guides';

export default async function HomeSeoHubs() {
  const { provincesList, qualifiedMunicipalities, fpFamiliesList } = await getDirectoryIndexes();

  const topMunicipalities = qualifiedMunicipalities.slice(0, 24);
  const topFpFamilies = fpFamiliesList.slice(0, 12);

  return (
    <section className="py-14 border-t border-slate-200/40 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 1. Provinces Directory */}
        <div>
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/10 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-wider mb-2 border border-primary-500/20">
              <MapPin className="w-3.5 h-3.5" />
              <span>Directorio Territorial GVA</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Explorar centros educativos por provincia y municipio
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Accede al catálogo completo de colegios públicos, concertados, privados e institutos en las tres provincias de la Comunitat Valenciana.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            {provincesList.map((prov) => (
              <Link
                key={prov.slug}
                href={`/provincia/${prov.slug}`}
                className="glass-panel rounded-2xl p-6 group hover:border-amber-500/50 transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-700 dark:text-primary-300">
                    {prov.bilingualName}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                    {prov.stats.total} centros
                  </span>
                </div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-2">
                  Provincia de {prov.name}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {prov.stats.publicCount} públicos • {prov.stats.concertedCount} concertados •{' '}
                  {prov.stats.privateCount} privados • {prov.stats.fpCentersCount} centros de FP en{' '}
                  {prov.stats.municipalitiesCount} municipios.
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400">
                  <span>Ver municipios y colegios de {prov.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          {/* Top 24 Municipalities */}
          <div className="glass-panel rounded-2xl p-5 sm:p-7">
            <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-500" />
                <span>Ciudades y municipios más buscados</span>
              </h3>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                471 municipios cubiertos en toda la Comunitat Valenciana
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {topMunicipalities.map((muni) => (
                <Link
                  key={muni.slug}
                  href={`/municipio/${muni.slug}`}
                  className="px-3 py-2 rounded-xl bg-white/70 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border border-slate-200/70 dark:border-white/10 text-xs font-bold text-gray-800 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 transition-all flex items-center justify-between gap-1.5"
                >
                  <span className="truncate">{muni.name}</span>
                  <span className="text-[10px] font-semibold text-gray-400 shrink-0">
                    {muni.stats.total}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 2. FP Professional Families Hub */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-wider mb-2 border border-rose-500/20">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Formación Profesional Oficial</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                Dónde estudiar FP en la Comunitat Valenciana
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Consulta institutos públicos y centros privados para cada familia profesional (Grado Básico, Medio y Superior).
              </p>
            </div>
            <Link
              href="/fp"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-bold transition-all"
            >
              <span>Ver las 26 familias de FP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {topFpFamilies.map((fam) => (
              <Link
                key={fam.slug}
                href={`/fp/${fam.slug}`}
                className="glass-card rounded-xl p-4 flex flex-col justify-between group hover:border-rose-500/40 transition-all"
              >
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors mb-1">
                    {fam.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {fam.cycles.length} ciclos • {fam.centers.length} centros
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-primary-600 dark:text-primary-400">
                  <span>Explorar ciclos</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 3. Practical Admission & Baremo Guides */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-2 border border-amber-500/25">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Guías Prácticas para Familias y Estudiantes</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                Admisión Escolar, Telematricula.es y Baremo de Puntos
              </h2>
            </div>
            <Link
              href="/guias"
              className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Ver todas las guías</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRACTICAL_GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guias/${guide.slug}`}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between group hover:border-amber-500/50 transition-all"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20 mb-2.5">
                    {guide.badge}
                  </span>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug mb-2">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
                    {guide.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/40 dark:border-white/10 flex items-center justify-between text-xs font-bold text-primary-600 dark:text-primary-400">
                  <span>{guide.readingTime}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
