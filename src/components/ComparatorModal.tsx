'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  X,
  Scale,
  Trash2,
  MapPin,
  Phone,
  Globe,
  GraduationCap,
  ArrowRight,
  ExternalLink,
  Heart,
} from 'lucide-react';
import { Center } from '@/types';
import { useFavorites } from '@/context/FavoritesContext';
import {
  formatLocationName,
  formatSchoolName,
  getCenterSlug,
  getFpCycleAcronym,
} from '@/lib/slug';

let cachedCatalog: Center[] | null = null;

export default function ComparatorModal() {
  const {
    favorites,
    toggleFavorite,
    clearFavorites,
    isComparatorOpen,
    setIsComparatorOpen,
  } = useFavorites();

  const [catalog, setCatalog] = useState<Center[] | null>(cachedCatalog);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isComparatorOpen || favorites.length === 0 || cachedCatalog) return;

    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch('/api/centers')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Center[]) => {
        if (active && Array.isArray(data)) {
          cachedCatalog = data;
          setCatalog(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isComparatorOpen, favorites.length]);

  const selectedCenters = (catalog || [])
    .filter((c) => favorites.includes(c.id))
    .slice(0, 4);

  return (
    <>
      {/* Floating Quick Bar when centers are saved */}
      {favorites.length > 0 && !isComparatorOpen && (
        <div className="fixed bottom-4 left-4 z-40 animate-fade-in-up">
          <button
            type="button"
            onClick={() => setIsComparatorOpen(true)}
            className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 shadow-xl border border-white/15 dark:border-slate-200 font-bold text-xs sm:text-sm hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
            <span>Mis centros ({favorites.length})</span>
            <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white text-[11px] font-extrabold flex items-center gap-1">
              <Scale className="w-3 h-3" />
              Comparar
            </span>
          </button>
        </div>
      )}

      {/* Modal Overlay */}
      {isComparatorOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsComparatorOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-base sm:text-lg text-gray-900 dark:text-white">
                    Comparador de Centros Educativos
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Compara hasta 4 colegios o institutos lado a lado ({Math.min(favorites.length, 4)} de 4 activos)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {favorites.length > 0 && (
                  <button
                    type="button"
                    onClick={clearFavorites}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Vaciar lista</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsComparatorOpen(false)}
                  aria-label="Cerrar comparador"
                  className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 overflow-auto">
              {loading ? (
                <div className="py-16 text-center text-sm font-bold text-gray-500">
                  Cargando datos comparativos...
                </div>
              ) : selectedCenters.length === 0 ? (
                <div className="py-14 text-center max-w-md mx-auto">
                  <Heart className="w-10 h-10 text-rose-400 mx-auto mb-3" />
                  <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
                    Aún no has guardado centros para comparar
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    Pulsa el icono del corazón en las tarjetas del buscador o en la ficha de cualquier colegio/instituto para añadirlo aquí.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {selectedCenters.map((c) => {
                    const name = formatSchoolName(c.name);
                    const muni = formatLocationName(c.municipality);
                    const prov = formatLocationName(c.province);
                    const addr = formatLocationName(c.address);
                    const slug = getCenterSlug(c);
                    const fpCount = c.fpCycles?.length || 0;
                    const acronyms = Array.from(
                      new Set(
                        (c.fpCycles || [])
                          .map((cy) => getFpCycleAcronym(cy.name))
                          .filter((a): a is string => Boolean(a))
                      )
                    ).slice(0, 5);

                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-800/40 p-4 flex flex-col justify-between gap-4 relative"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-primary-500/15 text-primary-700 dark:text-primary-300 border border-primary-500/25">
                              {c.type}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(c.id)}
                              title="Quitar del comparador"
                              className="p-1 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <h3 className="font-black text-base text-gray-900 dark:text-white leading-snug mb-1">
                            {name}
                          </h3>
                          <p className="text-[11px] font-mono text-gray-400 mb-3">
                            Código GVA: {c.id}
                          </p>

                          <div className="space-y-3 text-xs border-t border-slate-200/70 dark:border-white/10 pt-3">
                            <div>
                              <span className="font-bold text-gray-400 uppercase text-[10px] block mb-0.5">
                                Ubicación
                              </span>
                              <p className="font-semibold text-gray-800 dark:text-gray-200 flex items-start gap-1">
                                <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                <span>
                                  {muni} ({prov})
                                  <span className="block font-normal text-gray-500 dark:text-gray-400">
                                    {addr} • CP {c.zipCode}
                                  </span>
                                </span>
                              </p>
                            </div>

                            <div>
                              <span className="font-bold text-gray-400 uppercase text-[10px] block mb-1">
                                Etapas Educativas
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {c.levels.map((lvl) => (
                                  <span
                                    key={lvl}
                                    className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold text-[10px]"
                                  >
                                    {lvl}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="font-bold text-gray-400 uppercase text-[10px] block mb-0.5">
                                Formación Profesional
                              </span>
                              {fpCount > 0 ? (
                                <p className="text-gray-700 dark:text-gray-300 font-medium">
                                  <GraduationCap className="w-3.5 h-3.5 inline mr-1 text-rose-500" />
                                  {fpCount} ciclos oficiales
                                  {acronyms.length > 0 ? ` (${acronyms.join(', ')})` : ''}
                                </p>
                              ) : (
                                <p className="text-gray-400 italic">No imparte ciclos FP</p>
                              )}
                            </div>

                            <div>
                              <span className="font-bold text-gray-400 uppercase text-[10px] block mb-1">
                                Contacto Directo
                              </span>
                              <div className="space-y-1">
                                {c.phone ? (
                                  <a
                                    href={`tel:${c.phone}`}
                                    className="text-primary-600 dark:text-primary-400 font-bold flex items-center gap-1 hover:underline"
                                  >
                                    <Phone className="w-3 h-3" />
                                    {c.phone}
                                  </a>
                                ) : (
                                  <span className="text-gray-400">Sin teléfono registrado</span>
                                )}
                                {c.url && (
                                  <a
                                    href={c.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1 hover:underline truncate"
                                  >
                                    <Globe className="w-3 h-3 shrink-0" />
                                    <span>{c.hasCustomUrl ? 'Web propia del centro' : 'Ficha portal GVA'}</span>
                                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/centro/${slug}`}
                          onClick={() => setIsComparatorOpen(false)}
                          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition-all"
                        >
                          <span>Ver ficha completa</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
