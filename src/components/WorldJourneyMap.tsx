import { useEffect, useMemo, useState } from 'react';
import { geoDistance, geoGraticule10, geoInterpolate, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { motion, useReducedMotion } from 'motion/react';
import { Compass, MapPin, Navigation, Sparkles } from 'lucide-react';
import type { Locale } from '../data/masterProfile';
import { HankoSeal } from './GhibliEditorialKit';
import { ChapterReveal, EDITORIAL_EASE } from './MotionPrimitives';

type MapFocus = 'route' | 'tainan' | 'mit';

interface WorldJourneyMapProps {
  locale: Locale;
}

const TAINAN_COORDS: [number, number] = [120.227, 22.9997];
const MIT_COORDS: [number, number] = [-71.0942, 42.3601];

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 520;

interface CountryPathItem {
  id: string;
  name: string;
  d: string;
  isTaiwan: boolean;
  isUSA: boolean;
}

function formatLiveTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function WorldJourneyMap({ locale }: WorldJourneyMapProps) {
  const prefersReduced = useReducedMotion();
  const [focus, setFocus] = useState<MapFocus>('route');
  const [hoveredId, setHoveredId] = useState<'tainan' | 'mit' | null>(null);
  const [clocks, setClocks] = useState(() => ({
    tainan: formatLiveTime('Asia/Taipei'),
    mit: formatLiveTime('America/New_York'),
  }));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClocks({
        tainan: formatLiveTime('Asia/Taipei'),
        mit: formatLiveTime('America/New_York'),
      });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Precompute Pacific-centered Natural Earth projection & real geodesic path
  const mapData = useMemo(() => {
    const projection = geoNaturalEarth1()
      .rotate([-155, 0])
      .fitExtent(
        [
          [22, 22],
          [MAP_WIDTH - 22, MAP_HEIGHT - 22],
        ],
        { type: 'Sphere' }
      );

    const pathGen = geoPath(projection);

    const topology = countriesAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const geoCollection = feature(topology, topology.objects.countries) as unknown as {
      features: Array<{
        id?: string | number;
        properties?: { name?: string };
        geometry: unknown;
      }>;
    };

    const countries: CountryPathItem[] = [];
    for (const f of geoCollection.features) {
      const idStr = String(f.id ?? '');
      // Skip Antarctica (id 010) for balanced cartographic horizon
      if (idStr === '010') continue;
      const d = pathGen(f as unknown as Parameters<typeof pathGen>[0]);
      if (!d) continue;
      const name = f.properties?.name ?? '';
      countries.push({
        id: idStr || name,
        name,
        d,
        isTaiwan: idStr === '158' || name === 'Taiwan',
        isUSA: idStr === '840' || name === 'United States of America',
      });
    }

    const spherePath = pathGen({ type: 'Sphere' }) ?? '';
    const graticulePath = pathGen(geoGraticule10()) ?? '';

    const tainanPt = projection(TAINAN_COORDS) ?? [415, 193];
    const mitPt = projection(MIT_COORDS) ?? [808, 136];

    // Geodesic great-circle curve from Tainan -> MIT (80 samples)
    const interpolate = geoInterpolate(TAINAN_COORDS, MIT_COORDS);
    const arcPoints: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const pt = projection(interpolate(i / 80));
      if (pt) arcPoints.push([pt[0], pt[1]]);
    }
    const arcPath = arcPoints
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`)
      .join(' ');

    const distanceKm = Math.round(geoDistance(TAINAN_COORDS, MIT_COORDS) * 6371);

    // Midpoint label position slightly north of the geodesic apex
    const midPt = arcPoints[Math.floor(arcPoints.length * 0.5)] ?? [610, 96];

    return {
      countries,
      spherePath,
      graticulePath,
      tainanPt,
      mitPt,
      arcPath,
      midPt,
      distanceKm,
    };
  }, []);

  // Compute smooth camera transform inside the SVG canvas
  const cameraTransform = useMemo(() => {
    const [tx, ty] = mapData.tainanPt;
    const [mx, my] = mapData.mitPt;

    if (focus === 'tainan') {
      const scale = 2.45;
      const x = MAP_WIDTH / 2 - tx * scale;
      const y = MAP_HEIGHT / 2 - ty * scale;
      return { x, y, scale };
    }
    if (focus === 'mit') {
      const scale = 2.35;
      const x = MAP_WIDTH / 2 - mx * scale;
      const y = MAP_HEIGHT / 2 - my * scale;
      return { x, y, scale };
    }
    return { x: 0, y: 0, scale: 1 };
  }, [focus, mapData.mitPt, mapData.tainanPt]);

  const [tx, ty] = mapData.tainanPt;
  const [mx, my] = mapData.mitPt;

  return (
    <section
      id="world-map"
      className="py-20 sm:py-28 border-t border-[#3F5E4D]/20 bg-[#F4EDE0] scroll-mt-16 print:hidden"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-10">
        {/* Editorial Header + Interactive Focus Controls */}
        <ChapterReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                {locale === 'zh'
                  ? 'ROOM 07 · 世界航線與夢想座標'
                  : 'ROOM 07 · WORLD ATLAS & HORIZON'}
              </p>
              <HankoSeal text="遠航" size="sm" />
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12] text-[#1D2B24] text-balance">
              {locale === 'zh'
                ? '從台灣台南出發，飛向 MIT 的研究航線。'
                : 'From Tainan, Taiwan to MIT — charting the research horizon.'}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#45584E]">
              {locale === 'zh'
                ? '以太平洋為中心繪製的世界地圖：赤陶紅標記我此刻耕耘研究與工程的起點「台灣台南」，流金星芒標記我嚮往前往深造與探索前沿科學的「美國麻省理工學院（MIT）」。'
                : 'A Pacific-centered cartographic atlas pairing my current home and research base in Tainan, Taiwan (vermilion beacon) with my aspiration to study and push scientific frontiers at MIT in Cambridge, Massachusetts (golden horizon star).'}
            </p>
          </div>

          {/* Interactive Focus Segmented Control */}
          <div
            role="group"
            aria-label={locale === 'zh' ? '地圖焦點切換' : 'Map camera focus'}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAE1CE] border border-[#3F5E4D]/20 self-start lg:self-end shrink-0"
          >
            {(
              [
                {
                  id: 'route' as const,
                  zh: '世界全覽',
                  en: 'Full Route',
                  icon: Compass,
                },
                {
                  id: 'tainan' as const,
                  zh: '現在・台灣台南',
                  en: 'Now · Tainan',
                  icon: MapPin,
                },
                {
                  id: 'mit' as const,
                  zh: '目標・MIT',
                  en: 'Dream · MIT',
                  icon: Sparkles,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = focus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFocus(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#345C4B] ${
                    active
                      ? tab.id === 'tainan'
                        ? 'bg-[#B84227] text-[#FAF6EE] shadow-sm'
                        : tab.id === 'mit'
                          ? 'bg-[#9E6B24] text-[#FAF6EE] shadow-sm'
                          : 'bg-[#2D5242] text-[#FAF6EE] shadow-sm'
                      : 'text-[#3F5349] hover:text-[#1D2B24] hover:bg-[#FAF6EE]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{locale === 'zh' ? tab.zh : tab.en}</span>
                </button>
              );
            })}
          </div>
        </ChapterReveal>

        {/* Main Miyazaki Antique Cartographic Atlas Plate */}
        <ChapterReveal delay={0.05}>
          <div className="relative rounded-2xl bg-[#FCF8F0] border border-[#3F5E4D]/25 shadow-[0_22px_56px_-30px_rgba(29,43,36,0.28)] overflow-hidden">
            {/* Subtle top cartographic latitude ruler */}
            <div className="px-5 py-3 border-b border-[#3F5E4D]/16 bg-[#F4ECE0] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#4F6358]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#1D2B24]">
                  {locale === 'zh'
                    ? '太平洋中心自然地球投影 · NATURAL EARTH'
                    : 'PACIFIC-CENTERED NATURAL EARTH PROJECTION'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {locale === 'zh'
                    ? `大圓航距 ${mapData.distanceKm.toLocaleString()} km`
                    : `Great-Circle ${mapData.distanceKm.toLocaleString()} km`}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#A43B23] font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C25233] inline-block" />
                  <span>{locale === 'zh' ? '目前所在：台灣台南' : 'Current: Tainan, TW'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#915E1A] font-medium">
                  <span className="w-2.5 h-2.5 rotate-45 bg-[#C89236] inline-block" />
                  <span>{locale === 'zh' ? '夢想目標：MIT' : 'Horizon: MIT, USA'}</span>
                </span>
              </div>
            </div>

            {/* Interactive SVG World Atlas */}
            <div className="relative w-full aspect-[1000/520] bg-[#D6E4E1] select-none">
              <svg
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                role="img"
                aria-label={
                  locale === 'zh'
                    ? '世界地圖，標記目前所在的台灣台南與夢想前往的美國麻省理工學院 MIT 航線'
                    : 'World map highlighting current base in Tainan, Taiwan and dream destination at MIT, Cambridge, Massachusetts'
                }
                className="w-full h-full block"
              >
                <defs>
                  {/* Watercolor antique ocean gradient */}
                  <radialGradient id="ghibliOceanGrad" cx="50%" cy="46%" r="65%">
                    <stop offset="0%" stopColor="#E1ECE9" />
                    <stop offset="68%" stopColor="#CEDFDB" />
                    <stop offset="100%" stopColor="#B8CECA" />
                  </radialGradient>

                  {/* Great-circle golden-terracotta trajectory gradient */}
                  <linearGradient id="voyageArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C25233" />
                    <stop offset="50%" stopColor="#C98D32" />
                    <stop offset="100%" stopColor="#B57A20" />
                  </linearGradient>

                  {/* Soft glow filter for the two highlighted landmarks */}
                  <filter id="landmarkGlow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <clipPath id="atlasSphereClip">
                    <path d={mapData.spherePath} />
                  </clipPath>
                </defs>

                {/* Animated Camera Group (Smooth Zoom to Route / Tainan / MIT) */}
                <motion.g
                  animate={{
                    x: cameraTransform.x,
                    y: cameraTransform.y,
                    scale: cameraTransform.scale,
                  }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.85,
                    ease: EDITORIAL_EASE,
                  }}
                  style={{ transformOrigin: '0px 0px' }}
                >
                  {/* Ocean Sphere Backdrop */}
                  <path
                    d={mapData.spherePath}
                    fill="url(#ghibliOceanGrad)"
                    stroke="#7E9187"
                    strokeWidth={1.1}
                  />

                  {/* Subtle Cartographic Graticule Grid */}
                  <path
                    d={mapData.graticulePath}
                    fill="none"
                    stroke="#5E776D"
                    strokeOpacity={0.18}
                    strokeWidth={0.55}
                    clipPath="url(#atlasSphereClip)"
                  />

                  {/* All 176 Real Natural Earth Countries */}
                  <g clipPath="url(#atlasSphereClip)">
                    {mapData.countries.map((c) => {
                      const fill = c.isTaiwan
                        ? '#C84B2C'
                        : c.isUSA
                          ? '#A9C3B4'
                          : '#DBD2BE';
                      const stroke = c.isTaiwan
                        ? '#7C2210'
                        : c.isUSA
                          ? '#537361'
                          : '#8B7F69';
                      const strokeWidth = c.isTaiwan ? 1.0 : c.isUSA ? 0.75 : 0.52;

                      return (
                        <path
                          key={c.id}
                          d={c.d}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={strokeWidth}
                          className="transition-opacity duration-200"
                        />
                      );
                    })}
                  </g>

                  {/* Great-Circle Flight Arc: Tainan -> MIT */}
                  <g clipPath="url(#atlasSphereClip)">
                    {/* Soft glowing under-track */}
                    <path
                      d={mapData.arcPath}
                      fill="none"
                      stroke="#E8B85C"
                      strokeOpacity={0.35}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                    {/* Dashed antique cartographic voyage line */}
                    <motion.path
                      d={mapData.arcPath}
                      fill="none"
                      stroke="url(#voyageArcGrad)"
                      strokeWidth={2.0}
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                      initial={prefersReduced ? false : { pathLength: 0.15, opacity: 0.6 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 1.6, ease: EDITORIAL_EASE }}
                    />

                    {/* Mid-Pacific Geodesic Distance Callout (shown in full overview) */}
                    {focus === 'route' && (
                      <g transform={`translate(${mapData.midPt[0]}, ${mapData.midPt[1] - 16})`}>
                        <rect
                          x={-54}
                          y={-11}
                          width={108}
                          height={20}
                          rx={4}
                          fill="#FCF8F0"
                          fillOpacity={0.92}
                          stroke="#B88940"
                          strokeOpacity={0.55}
                          strokeWidth={0.8}
                        />
                        <text
                          textAnchor="middle"
                          y={2.5}
                          fill="#5B4423"
                          fontSize="9.5"
                          fontFamily="IBM Plex Mono, ui-monospace, monospace"
                          fontWeight="600"
                        >
                          {`${mapData.distanceKm.toLocaleString()} KM`}
                        </text>
                      </g>
                    )}
                  </g>

                  {/* ★ LANDMARK 01: TAINAN, TAIWAN (Current Home — Vermilion Beacon) ★ */}
                  <g
                    transform={`translate(${tx}, ${ty})`}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      locale === 'zh'
                        ? '聚焦台灣台南（目前所在）'
                        : 'Focus Tainan, Taiwan (Current Base)'
                    }
                    onClick={() => setFocus((prev) => (prev === 'tainan' ? 'route' : 'tainan'))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFocus((prev) => (prev === 'tainan' ? 'route' : 'tainan'));
                      }
                    }}
                    onMouseEnter={() => setHoveredId('tainan')}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer outline-none"
                  >
                    {/* Animated warm terracotta radar ripple */}
                    {!prefersReduced && (
                      <motion.circle
                        r={10}
                        fill="none"
                        stroke="#C84B2C"
                        strokeWidth={1.6}
                        initial={{ r: 6, opacity: 0.85 }}
                        animate={{ r: 22, opacity: 0 }}
                        transition={{
                          duration: 2.4,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                      />
                    )}

                    {/* Outer brass-terracotta ring */}
                    <circle
                      r={focus === 'tainan' || hoveredId === 'tainan' ? 9.5 : 8}
                      fill="#FAF6EE"
                      stroke="#B84227"
                      strokeWidth={2.4}
                      filter="url(#landmarkGlow)"
                    />
                    {/* Inner vermilion core */}
                    <circle r={4.2} fill="#B84227" />

                    {/* Callout Tag anchored neatly to the southwest */}
                    <g transform={`scale(${1 / Math.sqrt(cameraTransform.scale)})`}>
                      <line
                        x1={-7}
                        y1={7}
                        x2={-22}
                        y2={22}
                        stroke="#B84227"
                        strokeWidth={1.2}
                      />
                      <g transform="translate(-148, 16)">
                        <rect
                          x={0}
                          y={0}
                          width={126}
                          height={36}
                          rx={6}
                          fill="#FCF8F0"
                          fillOpacity={0.96}
                          stroke="#B84227"
                          strokeWidth={1.2}
                        />
                        <text
                          x={10}
                          y={14}
                          fill="#B84227"
                          fontSize="8.5"
                          fontFamily="IBM Plex Mono, ui-monospace, monospace"
                          fontWeight="700"
                        >
                          {locale === 'zh' ? 'NOW · 目前所在' : 'NOW · CURRENT BASE'}
                        </text>
                        <text
                          x={10}
                          y={28}
                          fill="#1D2B24"
                          fontSize="11"
                          fontFamily="Noto Serif TC, Georgia, serif"
                          fontWeight="700"
                        >
                          {locale === 'zh' ? '台灣・台南 Tainan' : 'Tainan, Taiwan'}
                        </text>
                      </g>
                    </g>
                  </g>

                  {/* ★ LANDMARK 02: MIT, CAMBRIDGE MA (Dream Destination — Golden Horizon Star) ★ */}
                  <g
                    transform={`translate(${mx}, ${my})`}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      locale === 'zh'
                        ? '聚焦美國麻省理工學院 MIT（夢想目標）'
                        : 'Focus MIT, Cambridge MA (Dream Destination)'
                    }
                    onClick={() => setFocus((prev) => (prev === 'mit' ? 'route' : 'mit'))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFocus((prev) => (prev === 'mit' ? 'route' : 'mit'));
                      }
                    }}
                    onMouseEnter={() => setHoveredId('mit')}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer outline-none"
                  >
                    {/* Subtle rotating celestial orbit ring */}
                    {!prefersReduced && (
                      <motion.circle
                        r={15}
                        fill="none"
                        stroke="#C89236"
                        strokeWidth={1.2}
                        strokeDasharray="3 3"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                      />
                    )}

                    {/* Deep forest medallion backing so the gold 4-point star gleams */}
                    <circle
                      r={focus === 'mit' || hoveredId === 'mit' ? 11.5 : 10}
                      fill="#1B2E26"
                      stroke="#E2B259"
                      strokeWidth={1.8}
                      filter="url(#landmarkGlow)"
                    />
                    {/* Four-pointed golden star echoing Ives's official logo */}
                    <path
                      d="M0,-7.6 L2.0,-2.0 L7.6,0 L2.0,2.0 L0,7.6 L-2.0,2.0 L-7.6,0 L-2.0,-2.0 Z"
                      fill="#F3CA7A"
                    />

                    {/* Callout Tag anchored cleanly to the southeast */}
                    <g transform={`scale(${1 / Math.sqrt(cameraTransform.scale)})`}>
                      <line
                        x1={8}
                        y1={8}
                        x2={20}
                        y2={22}
                        stroke="#9E6B24"
                        strokeWidth={1.2}
                      />
                      <g transform="translate(18, 18)">
                        <rect
                          x={0}
                          y={0}
                          width={136}
                          height={36}
                          rx={6}
                          fill="#1B2E26"
                          fillOpacity={0.96}
                          stroke="#E2B259"
                          strokeWidth={1.2}
                        />
                        <text
                          x={10}
                          y={14}
                          fill="#F3CA7A"
                          fontSize="8.5"
                          fontFamily="IBM Plex Mono, ui-monospace, monospace"
                          fontWeight="700"
                        >
                          {locale === 'zh' ? 'DREAM · 夢想目標' : 'DREAM · HORIZON'}
                        </text>
                        <text
                          x={10}
                          y={28}
                          fill="#FAF6EE"
                          fontSize="11"
                          fontFamily="Cormorant Garamond, Noto Serif TC, serif"
                          fontWeight="700"
                        >
                          {locale === 'zh' ? 'MIT · 麻省理工學院' : 'MIT · Cambridge, MA'}
                        </text>
                      </g>
                    </g>
                  </g>
                </motion.g>

                {/* Vintage Miyazaki Compass Rose in Bottom-Left Ocean Corner */}
                <g transform="translate(64, 456)" opacity={0.78} pointerEvents="none">
                  <circle
                    r={28}
                    fill="#FCF8F0"
                    fillOpacity={0.62}
                    stroke="#6B7D72"
                    strokeWidth={0.9}
                  />
                  <circle
                    r={22}
                    fill="none"
                    stroke="#6B7D72"
                    strokeDasharray="2 2"
                    strokeWidth={0.6}
                  />
                  <path d="M0,-24 L4,-4 L0,-8 L-4,-4 Z" fill="#B84227" />
                  <path d="M0,24 L4,4 L0,8 L-4,4 Z" fill="#3F5E4D" />
                  <path d="M24,0 L4,4 L8,0 L4,-4 Z" fill="#3F5E4D" />
                  <path d="M-24,0 L-4,4 L-8,0 L-4,-4 Z" fill="#3F5E4D" />
                  <text
                    y={-31}
                    textAnchor="middle"
                    fill="#2B3E34"
                    fontSize="9"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="600"
                  >
                    N
                  </text>
                </g>
              </svg>

              {/* Reset View Floating Control when zoomed in */}
              {focus !== 'route' && (
                <button
                  type="button"
                  onClick={() => setFocus('route')}
                  className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FCF8F0]/95 border border-[#3F5E4D]/25 text-xs font-medium text-[#1D2B24] hover:bg-[#FFFFFF] shadow-sm transition-colors cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#A65B32]" aria-hidden="true" />
                  <span>{locale === 'zh' ? '返回世界全覽' : 'Reset to Full Map'}</span>
                </button>
              )}
            </div>

            {/* Companion Two-Column Monograph Waypoint Strip (No Cards-Within-Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#3F5E4D]/20 border-t border-[#3F5E4D]/20 bg-[#FAF5EB]">
              {/* Waypoint 01: Tainan, Taiwan */}
              <button
                type="button"
                onClick={() => setFocus('tainan')}
                className={`text-left p-6 sm:p-8 space-y-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#B84227] ${
                  focus === 'tainan' ? 'bg-[#F8EFE4]' : 'hover:bg-[#F5EEE0]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-semibold text-[#B84227]">
                    {locale === 'zh' ? '01 · 目前所在基地' : '01 · CURRENT BASE'}
                  </span>
                  <span className="text-[#5B7065] tabular-nums">
                    22.9997° N · 120.2270° E · {clocks.tainan} UTC+8
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                  {locale === 'zh' ? '台灣・台南（Tainan, Taiwan）' : 'Tainan, Taiwan'}
                </h3>
                <p className="text-sm leading-relaxed text-[#45584E]">
                  {locale === 'zh'
                    ? '目前於南臺科技大學資訊工程系與 Generative AI Lab 投入研究與系統實作，在台南完成 MR CPR Training、心臟數位孿生與邊緣 AI 系統，並持續發表國際論文與參與 GDG on Campus 社群教學。'
                    : 'Building and researching at Southern Taiwan University of Science and Technology (CSIE & Generative AI Lab)—developing MR CPR Training, Cardiac Digital Twin, and Edge-AI systems while publishing internationally and teaching with GDG on Campus.'}
                </p>
              </button>

              {/* Waypoint 02: MIT, Cambridge MA */}
              <button
                type="button"
                onClick={() => setFocus('mit')}
                className={`text-left p-6 sm:p-8 space-y-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#9E6B24] ${
                  focus === 'mit' ? 'bg-[#F3ECE0]' : 'hover:bg-[#F5EEE0]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-semibold text-[#9E6B24]">
                    {locale === 'zh' ? '02 · 夢想前往座標' : '02 · DREAM HORIZON'}
                  </span>
                  <span className="text-[#5B7065] tabular-nums">
                    42.3601° N · 71.0942° W · {clocks.mit} ET
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                  {locale === 'zh'
                    ? '美國麻省理工學院（MIT · Cambridge, MA）'
                    : 'MIT — Cambridge, Massachusetts'}
                </h3>
                <p className="text-sm leading-relaxed text-[#45584E]">
                  {locale === 'zh'
                    ? '嚮往前往 MIT 跨足計算神經科學、心血管工程與人工智慧建模（Neuroscience × Cardiovascular × Computational Modeling），攻讀博士並把好奇心化為能真正幫助人類健康的醫療科技。'
                    : 'Aspiring to pursue doctoral research at MIT bridging computational neuroscience, cardiovascular engineering, and trustworthy AI—turning curiosity into clinical technologies that understand and support human physiology.'}
                </p>
              </button>
            </div>
          </div>
        </ChapterReveal>
      </div>
    </section>
  );
}
