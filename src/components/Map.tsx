'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Center } from '@/types';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { formatLocationName, formatSchoolName, getCenterSlug } from '@/lib/slug';

interface MapProps {
  centers: Center[];
}

// Cache single-pin DivIcons by ownership type (zero external CDN requests)
const pinIconCache = new Map<string, L.DivIcon>();

function getPinIcon(type: string): L.DivIcon {
  const key = (type || 'DEFAULT').toUpperCase();
  const cached = pinIconCache.get(key);
  if (cached) return cached;

  let color = '#114b5f'; // Público (Teal)
  if (key === 'CONCERTADO') color = '#7e22ce'; // Purple
  else if (key === 'PRIVADO') color = '#d97706'; // Amber

  const html = `
    <div style="
      width: 28px;
      height: 28px;
      border-radius: 9999px 9999px 9999px 2px;
      background: ${color};
      border: 2.5px solid #ffffff;
      box-shadow: 0 4px 10px rgba(0,0,0,0.28);
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="width: 8px; height: 8px; border-radius: 9999px; background: #ffffff;"></div>
    </div>
  `;

  const icon = L.divIcon({
    html,
    className: 'custom-pin-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });

  pinIconCache.set(key, icon);
  return icon;
}

function getClusterIcon(count: number): L.DivIcon {
  const size = count >= 100 ? 48 : count >= 20 ? 42 : 36;
  const bg =
    count >= 100
      ? 'linear-gradient(135deg, #d38c28 0%, #d97706 100%)'
      : 'linear-gradient(135deg, #114b5f 0%, #2a6580 100%)';

  const html = `
    <div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${bg};
      color: #ffffff;
      font-weight: 800;
      font-size: ${count >= 100 ? 13 : 12}px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 3px solid rgba(255,255,255,0.92);
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.32);
      font-family: sans-serif;
    ">${count}</div>
  `;

  return L.divIcon({
    html,
    className: 'custom-cluster-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

interface ClusterItem {
  type: 'cluster';
  id: string;
  lat: number;
  lng: number;
  count: number;
}

interface SingleItem {
  type: 'point';
  center: Center;
}

type RenderItem = ClusterItem | SingleItem;

function projectLngLatToWorldPx(lng: number, lat: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function ClusteredMarkers({ centers }: { centers: Center[] }) {
  const map = useMap();
  const [viewState, setViewState] = useState(() => ({
    zoom: map.getZoom(),
    bounds: map.getBounds(),
  }));

  const syncViewport = useCallback(() => {
    setViewState({
      zoom: map.getZoom(),
      bounds: map.getBounds(),
    });
  }, [map]);

  useMapEvents({
    moveend: syncViewport,
    zoomend: syncViewport,
  });

  useEffect(() => {
    const valid = centers.filter(
      (c) => Number.isFinite(c.lat) && Number.isFinite(c.lng) && c.lat !== 0 && c.lng !== 0
    );
    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], 15);
    } else if (valid.length > 1) {
      const lats = valid.map((c) => c.lat);
      const lngs = valid.map((c) => c.lng);
      const bounds = L.latLngBounds(
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)]
      );
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
    // Sync viewport after fitBounds settles
    const t = setTimeout(syncViewport, 120);
    return () => clearTimeout(t);
  }, [centers, map, syncViewport]);

  const items: RenderItem[] = useMemo(() => {
    const paddedBounds = viewState.bounds.pad(0.25);
    const inView = centers.filter(
      (c) =>
        Number.isFinite(c.lat) &&
        Number.isFinite(c.lng) &&
        c.lat !== 0 &&
        c.lng !== 0 &&
        paddedBounds.contains([c.lat, c.lng])
    );

    // At street level or small set, render individual pins directly
    if (viewState.zoom >= 14 || inView.length <= 45) {
      return inView.map((center) => ({ type: 'point', center }));
    }

    // Fast screen-space spatial grid clustering (~64px grid cell)
    const cellSize = 64;
    const buckets = new Map<
      string,
      { sumLat: number; sumLng: number; list: Center[] }
    >();

    for (const c of inView) {
      const { x, y } = projectLngLatToWorldPx(c.lng, c.lat, viewState.zoom);
      const gx = Math.floor(x / cellSize);
      const gy = Math.floor(y / cellSize);
      const key = `${gx}:${gy}`;
      const b = buckets.get(key);
      if (b) {
        b.sumLat += c.lat;
        b.sumLng += c.lng;
        b.list.push(c);
      } else {
        buckets.set(key, { sumLat: c.lat, sumLng: c.lng, list: [c] });
      }
    }

    const output: RenderItem[] = [];
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.list.length === 1) {
        output.push({ type: 'point', center: bucket.list[0] });
      } else {
        output.push({
          type: 'cluster',
          id: `cluster-${viewState.zoom}-${key}`,
          lat: bucket.sumLat / bucket.list.length,
          lng: bucket.sumLng / bucket.list.length,
          count: bucket.list.length,
        });
      }
    }

    return output;
  }, [centers, viewState]);

  return (
    <>
      {items.map((item) => {
        if (item.type === 'cluster') {
          return (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={getClusterIcon(item.count)}
              eventHandlers={{
                click: () => {
                  map.flyTo([item.lat, item.lng], Math.min(viewState.zoom + 2, 15), {
                    duration: 0.45,
                  });
                },
              }}
            />
          );
        }

        const center = item.center;
        const schoolName = formatSchoolName(center.name);
        const muniName = formatLocationName(center.municipality);
        const streetAddress = formatLocationName(center.address);
        const slug = getCenterSlug(center);

        return (
          <Marker
            key={center.id}
            position={[center.lat, center.lng]}
            icon={getPinIcon(center.type)}
          >
            <Popup className="premium-popup-container" minWidth={270} maxWidth={330}>
              <div className="flex flex-col group/popup bg-white dark:bg-gray-900 w-full">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#114b5f] via-[#d38c28] to-[#f59e0b]" />

                <div className="p-4 flex flex-col gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase border bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 block w-fit mb-1.5">
                      {center.type}
                    </span>
                    <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                      {schoolName}
                    </h3>
                  </div>

                  <div className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                    <MapPin className="w-3.5 h-3.5 text-primary-700 dark:text-primary-400 mt-0.5 shrink-0" />
                    <p className="text-xs leading-relaxed line-clamp-2">
                      <span className="block text-gray-900 dark:text-white font-semibold">
                        {muniName}
                      </span>
                      {streetAddress && <span className="opacity-85">{streetAddress}</span>}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {center.levels.map((lvl) => (
                      <span
                        key={lvl}
                        className="px-1.5 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border border-primary-100 dark:border-primary-800/50 text-[10px] font-semibold rounded-md"
                      >
                        {lvl}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-800 mt-1">
                    <Link
                      href={`/centro/${slug}`}
                      className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 via-[#d38c28] to-amber-600 text-white shadow-sm hover:opacity-95 transition-all"
                    >
                      Ver ficha completa
                    </Link>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export default function CentersMap({ centers }: MapProps) {
  const defaultCenter: [number, number] = [39.4699, -0.3763];

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer
        center={defaultCenter}
        zoom={8}
        preferCanvas={true}
        scrollWheelZoom={true}
        className="h-full w-full rounded-xl shadow-inner z-0 premium-popup-container bg-gray-100 dark:bg-gray-950"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClusteredMarkers centers={centers} />
      </MapContainer>
    </div>
  );
}
