import { useEffect, useMemo, useState } from 'react';
import { geoDistance, geoGraticule10, geoInterpolate, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Locale } from '../data/masterProfile';
import { ChapterReveal, EDITORIAL_EASE } from './MotionPrimitives';

type MapFocus = 'route' | 'tainan' | 'mit';

interface WorldJourneyMapProps {
  locale: Locale;
}

const TAINAN_COORDS: [number, number] = [120.227, 22.9997];
const MIT_COORDS: [number, number] = [-71.0942, 42.3601];

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 480;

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

  const mapData = useMemo(() => {
    const projection = geoNaturalEarth1()
      .rotate([-155, 0])
      .fitExtent(
        [
          [24, 18],
          [MAP_WIDTH - 24, MAP_HEIGHT - 18],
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

    const tainanPt = projection(TAINAN_COORDS) ?? [415, 185];
    const mitPt = projection(MIT_COORDS) ?? [808, 128];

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

    return {
      countries,
      spherePath,
      graticulePath,
      tainanPt,
      mitPt,
      arcPath,
      distanceKm,
    };
  }, []);

  const cameraTransform = useMemo(() => {
    const [tx, ty] = mapData.tainanPt;
    const [mx, my] = mapData.mitPt;

    if (focus === 'tainan') {
      const scale = 2.35;
      return {
        x: MAP_WIDTH / 2 - tx * scale,
        y: MAP_HEIGHT / 2 - ty * scale,
        scale,
      };
    }
    if (focus === 'mit') {
      const scale = 2.25;
      return {
        x: MAP_WIDTH / 2 - mx * scale,
        y: MAP_HEIGHT / 2 - my * scale,
        scale,
      };
    }
    return { x: 0, y: 0, scale: 1 };
  }, [focus, mapData.mitPt, mapData.tainanPt]);

  const [tx, ty] = mapData.tainanPt;
  const [mx, my] = mapData.mitPt;

  return (
    <section
      id="world-map"
      className="py-14 sm:py-16 border-t border-[#3F5E4D]/18 bg-[#F4EDE0] scroll-mt-16 print:hidden"
    >
      <div className="max-w-4xl mx-auto px-6 sm:px-8 space-y-4">
        {/* Quiet Top Row */}
        <ChapterReveal className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[11px] font-mono tracking-[0.14em] text-[#5B7065]">
            <span className="text-[#A65B32]">ROOM 07</span>
            <span aria-hidden="true">·</span>
            <span>{locale === 'zh' ? '座標與方向' : 'COORDINATES'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{mapData.distanceKm.toLocaleString()} km</span>
          </div>

          <div
            role="group"
            aria-label={locale === 'zh' ? '地圖焦點切換' : 'Map view'}
            className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#EAE1CE] border border-[#3F5E4D]/18"
          >
            {(
              [
                { id: 'route' as const, zh: '全覽', en: 'All' },
                { id: 'tainan' as const, zh: '台南', en: 'Tainan' },
                { id: 'mit' as const, zh: 'MIT', en: 'MIT' },
              ] as const
            ).map((tab) => {
              const active = focus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFocus(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#345C4B] ${
                    active
                      ? 'bg-[#2D5242] text-[#FAF6EE]'
                      : 'text-[#4B5F55] hover:text-[#1D2B24]'
                  }`}
                >
                  {locale === 'zh' ? tab.zh : tab.en}
                </button>
              );
            })}
          </div>
        </ChapterReveal>

        {/* Compact Understated Atlas Plate */}
        <ChapterReveal delay={0.04}>
          <div className="rounded-xl bg-[#FCF8F0] border border-[#3F5E4D]/22 overflow-hidden">
            {/* Subtle Map Canvas */}
            <div className="relative w-full aspect-[1000/480] max-h-[370px] bg-[#D6E4E1] select-none">
              <svg
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                role="img"
                aria-label={
                  locale === 'zh'
                    ? '世界地圖：標記台灣台南與 MIT 座標'
                    : 'World map marking Tainan, Taiwan and MIT'
                }
                className="w-full h-full block"
              >
                <defs>
                  <radialGradient id="ghibliOceanGrad" cx="50%" cy="46%" r="65%">
                    <stop offset="0%" stopColor="#E2ECEA" />
                    <stop offset="70%" stopColor="#D0E0DC" />
                    <stop offset="100%" stopColor="#BDD1CD" />
                  </radialGradient>

                  <linearGradient id="voyageArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#B84B2E" />
                    <stop offset="100%" stopColor="#B27F2D" />
                  </linearGradient>

                  <clipPath id="atlasSphereClip">
                    <path d={mapData.spherePath} />
                  </clipPath>
                </defs>

                <motion.g
                  animate={{
                    x: cameraTransform.x,
                    y: cameraTransform.y,
                    scale: cameraTransform.scale,
                  }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.75,
                    ease: EDITORIAL_EASE,
                  }}
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <path
                    d={mapData.spherePath}
                    fill="url(#ghibliOceanGrad)"
                    stroke="#84978E"
                    strokeWidth={0.9}
                  />

                  <path
                    d={mapData.graticulePath}
                    fill="none"
                    stroke="#5E776D"
                    strokeOpacity={0.14}
                    strokeWidth={0.5}
                    clipPath="url(#atlasSphereClip)"
                  />

                  <g clipPath="url(#atlasSphereClip)">
                    {mapData.countries.map((c) => {
                      const fill = c.isTaiwan
                        ? '#C25233'
                        : c.isUSA
                          ? '#B5C9BC'
                          : '#DDD5C3';
                      const stroke = c.isTaiwan
                        ? '#7C2210'
                        : c.isUSA
                          ? '#627E6D'
                          : '#938874';
                      const strokeWidth = c.isTaiwan ? 0.9 : c.isUSA ? 0.65 : 0.45;

                      return (
                        <path
                          key={c.id}
                          d={c.d}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={strokeWidth}
                        />
                      );
                    })}
                  </g>

                  {/* Delicate Geodesic Arc */}
                  <g clipPath="url(#atlasSphereClip)">
                    <motion.path
                      d={mapData.arcPath}
                      fill="none"
                      stroke="url(#voyageArcGrad)"
                      strokeWidth={1.35}
                      strokeOpacity={0.8}
                      strokeDasharray="4 4"
                      strokeLinecap="round"
                      initial={prefersReduced ? false : { pathLength: 0.2, opacity: 0.5 }}
                      whileInView={{ pathLength: 1, opacity: 0.85 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
                    />
                  </g>

                  {/* Marker 01: Tainan, Taiwan (Quiet Vermilion Dot) */}
                  <g
                    transform={`translate(${tx}, ${ty})`}
                    role="button"
                    tabIndex={0}
                    aria-label="Tainan, Taiwan"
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
                    {!prefersReduced && (
                      <motion.circle
                        r={6}
                        fill="none"
                        stroke="#C25233"
                        strokeWidth={1.1}
                        initial={{ r: 4.5, opacity: 0.65 }}
                        animate={{ r: 14, opacity: 0 }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
                      />
                    )}
                    <circle
                      r={focus === 'tainan' || hoveredId === 'tainan' ? 6 : 5}
                      fill="#FAF6EE"
                      stroke="#B84227"
                      strokeWidth={1.8}
                    />
                    <circle r={2.4} fill="#B84227" />

                    {/* Minimal Whisper Label */}
                    <g transform={`scale(${1 / Math.sqrt(cameraTransform.scale)})`}>
                      <text
                        x={-11}
                        y={15}
                        textAnchor="end"
                        fill="#7A2815"
                        fontSize="10.5"
                        fontFamily="Noto Serif TC, Georgia, serif"
                        fontWeight="600"
                      >
                        {locale === 'zh' ? '台南' : 'Tainan'}
                      </text>
                    </g>
                  </g>

                  {/* Marker 02: MIT (Quiet Golden Star) */}
                  <g
                    transform={`translate(${mx}, ${my})`}
                    role="button"
                    tabIndex={0}
                    aria-label="MIT, Cambridge"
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
                    <circle
                      r={focus === 'mit' || hoveredId === 'mit' ? 7.5 : 6.5}
                      fill="#1B2E26"
                      stroke="#DFB059"
                      strokeWidth={1.3}
                    />
                    <path
                      d="M0,-4.6 L1.2,-1.2 L4.6,0 L1.2,1.2 L0,4.6 L-1.2,1.2 L-4.6,0 L-1.2,-1.2 Z"
                      fill="#F3CA7A"
                    />

                    {/* Minimal Whisper Label */}
                    <g transform={`scale(${1 / Math.sqrt(cameraTransform.scale)})`}>
                      <text
                        x={11}
                        y={14}
                        textAnchor="start"
                        fill="#203129"
                        fontSize="10.5"
                        fontFamily="Cormorant Garamond, Georgia, serif"
                        fontWeight="700"
                      >
                        MIT
                      </text>
                    </g>
                  </g>
                </motion.g>

                {/* Delicate Small Compass Rose */}
                <g transform="translate(46, 434)" opacity={0.65} pointerEvents="none">
                  <circle
                    r={17}
                    fill="#FCF8F0"
                    fillOpacity={0.55}
                    stroke="#6B7D72"
                    strokeWidth={0.7}
                  />
                  <path d="M0,-14 L2.6,-2.6 L0,-5 L-2.6,-2.6 Z" fill="#B84227" />
                  <path d="M0,14 L2.6,2.6 L0,5 L-2.6,2.6 Z" fill="#3F5E4D" />
                  <path d="M14,0 L2.6,2.6 L5,0 L2.6,-2.6 Z" fill="#3F5E4D" />
                  <path d="M-14,0 L-2.6,2.6 L-5,0 L-2.6,-2.6 Z" fill="#3F5E4D" />
                </g>
              </svg>
            </div>

            {/* Quiet Compact Two-Column Footer Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#3F5E4D]/16 border-t border-[#3F5E4D]/16 bg-[#FAF5EB]">
              <button
                type="button"
                onClick={() => setFocus((prev) => (prev === 'tainan' ? 'route' : 'tainan'))}
                className={`text-left px-5 py-3.5 flex items-baseline justify-between gap-3 transition-colors cursor-pointer ${
                  focus === 'tainan' ? 'bg-[#F5ECE0]' : 'hover:bg-[#F5EEE0]'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#1D2B24]">
                    <span className="w-2 h-2 rounded-full bg-[#B84227] shrink-0" />
                    <span className="font-serif text-sm font-semibold">
                      {locale === 'zh' ? '台灣・台南' : 'Tainan, Taiwan'}
                    </span>
                    <span className="text-[11px] font-mono text-[#A65B32]">
                      {locale === 'zh' ? '現在' : 'Now'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B7065] pl-4">
                    {locale === 'zh' ? '南臺科大 · WMSLab' : 'STUST · WMSLab'}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#6B7E74] tabular-nums shrink-0">
                  {clocks.tainan} UTC+8
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFocus((prev) => (prev === 'mit' ? 'route' : 'mit'))}
                className={`text-left px-5 py-3.5 flex items-baseline justify-between gap-3 transition-colors cursor-pointer ${
                  focus === 'mit' ? 'bg-[#F2EBE0]' : 'hover:bg-[#F5EEE0]'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#1D2B24]">
                    <span className="w-2 h-2 rotate-45 bg-[#C89236] shrink-0" />
                    <span className="font-serif text-sm font-semibold">
                      MIT · Cambridge
                    </span>
                    <span className="text-[11px] font-mono text-[#915E1A]">
                      {locale === 'zh' ? '目標' : 'Aspiration'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B7065] pl-4">
                    {locale === 'zh'
                      ? 'Massachusetts · 未來研究方向'
                      : 'Massachusetts · Future Research'}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#6B7E74] tabular-nums shrink-0">
                  {clocks.mit} ET
                </span>
              </button>
            </div>

            {/* Detail Narrative — Hidden in 'route' overview, revealed only when Tainan or MIT is clicked */}
            <AnimatePresence initial={false} mode="wait">
              {focus !== 'route' && (
                <motion.div
                  key={focus}
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="overflow-hidden border-t border-[#3F5E4D]/16 bg-[#FCF8F0]"
                >
                  <div className="px-5 py-4 sm:px-6 sm:py-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span
                        className={
                          focus === 'tainan'
                            ? 'font-semibold text-[#B84227]'
                            : 'font-semibold text-[#915E1A]'
                        }
                      >
                        {focus === 'tainan'
                          ? locale === 'zh'
                            ? '台灣・台南（22.9997° N, 120.2270° E）'
                            : 'Tainan, Taiwan · 22.9997° N, 120.2270° E'
                          : locale === 'zh'
                            ? '美國麻省理工學院 MIT（42.3601° N, 71.0942° W）'
                            : 'MIT, Cambridge MA · 42.3601° N, 71.0942° W'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFocus('route')}
                        className="text-[#5B7065] hover:text-[#1D2B24] underline underline-offset-4 cursor-pointer"
                      >
                        {locale === 'zh' ? '返回全覽' : 'Back to overview'}
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#45584E]">
                      {focus === 'tainan'
                        ? locale === 'zh'
                          ? '目前於台南資訊工程領域與 WMSLab（無線與行動服務／虛實整合服務實驗室）持續投入研究，並曾於 Generative AI Lab 完成 MR CPR Training、心臟數位孿生與邊緣 AI 系統，發表國際論文與參與 GDG on Campus 教學。'
                          : 'Currently researching in Tainan with WMSLab (Wireless and Mobile Services / Cyber-physical Service Laboratory), following research at Generative AI Lab on MR CPR Training, Cardiac Digital Twin, and Edge-AI systems alongside international publications and GDG on Campus teaching.'
                        : locale === 'zh'
                          ? '嚮往前往 MIT 跨足計算神經科學、心血管工程與人工智慧建模（Neuroscience × Cardiovascular × Computational Modeling），攻讀博士並把好奇心化為能真正幫助人類健康的醫療科技。'
                          : 'Aspiring to pursue doctoral research at MIT bridging computational neuroscience, cardiovascular engineering, and trustworthy AI—turning curiosity into clinical technologies that understand and support human physiology.'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ChapterReveal>
      </div>
    </section>
  );
}
