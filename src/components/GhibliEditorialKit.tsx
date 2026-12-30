import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Locale, SelectedProject } from '../data/masterProfile';
import { PROJECT_ARTWORK } from '../data/projectArtwork';
import { ChapterReveal } from './MotionPrimitives';

/**
 * Hand-carved Vermilion Cinnabar Hanko Artist Seal (朱振瑋印)
 * Signature anchor inspired by Japanese art monographs & Studio Ghibli exhibition posters.
 */
interface HankoSealProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function HankoSeal({ text = '振瑋', size = 'md', className = '' }: HankoSealProps) {
  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-[11px] border-[1.5px]'
      : size === 'lg'
        ? 'w-11 h-11 text-[15px] border-2'
        : 'w-9 h-9 text-[13px] border-[1.75px]';

  return (
    <span
      aria-label={`印章 ${text}`}
      className={`inline-flex items-center justify-center rounded-[4px] border-[#B6452C] bg-[#B6452C]/10 text-[#B6452C] font-serif font-bold leading-none select-none shadow-[inset_0_0_0_1px_rgba(182,69,44,0.22)] ${dims} ${className}`}
    >
      <span className="tategaki tracking-[0.06em]">{text}</span>
    </span>
  );
}

/**
 * Subtle tactile analog paper grain texture overlay
 */
export function PaperGrainLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] paper-grain-overlay opacity-[0.035] mix-blend-multiply print:hidden"
    />
  );
}

/**
 * Mitaka Ghibli Museum–Inspired 35mm Cinema Filmstrip Works Reel
 * Treats completed works like illuminated 35mm film frames held up to daylight.
 */
interface MitakaFilmstripReelProps {
  projects: SelectedProject[];
  locale: Locale;
  onSelectProject: (id: string) => void;
}

export function MitakaFilmstripReel({
  projects,
  locale,
  onSelectProject,
}: MitakaFilmstripReelProps) {
  const reelRef = useRef<HTMLDivElement | null>(null);

  const illustratedProjects = projects.filter((p) => Boolean(PROJECT_ARTWORK[p.id]));

  const scrollReel = (dir: 'prev' | 'next') => {
    const el = reelRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.65);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono tracking-[0.18em] text-[#A65B32]">
            {locale === 'zh'
              ? '35MM EXHIBITION FILMSTRIP · 作品膠捲手札'
              : '35MM EXHIBITION FILMSTRIP · CURATED REEL'}
          </div>
          <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1D2B24]">
            {locale === 'zh'
              ? '如同透光檢視三鷹吉卜力底片——點擊任一影格展開完整研究手記。'
              : 'Hold each frame to the light—click any 35mm cel to open the full research monograph.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollReel('prev')}
            aria-label={locale === 'zh' ? '向左捲動膠捲' : 'Scroll filmstrip left'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#3F5E4D]/30 bg-[#FAF6EE] text-[#1D2B24] hover:border-[#A65B32] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollReel('next')}
            aria-label={locale === 'zh' ? '向右捲動膠捲' : 'Scroll filmstrip right'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#3F5E4D]/30 bg-[#FAF6EE] text-[#1D2B24] hover:border-[#A65B32] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Authentic 35mm Darkroom Filmstrip Track */}
      <div className="relative rounded-2xl overflow-hidden bg-[#1D2623] border border-[#2F3E38] shadow-xl">
        {/* Top sprocket row */}
        <div className="h-6 border-b border-white/10 px-4 flex items-center justify-between">
          <div className="h-2.5 w-full filmstrip-sprockets opacity-85" aria-hidden="true" />
        </div>

        {/* Horizontally scrollable illuminated film frames */}
        <div
          ref={reelRef}
          className="flex gap-5 overflow-x-auto no-scrollbar px-6 py-6 snap-x snap-mandatory scroll-smooth"
        >
          {illustratedProjects.map((project, idx) => {
            const art = PROJECT_ARTWORK[project.id];
            const frameCode = `IVES-26 · ${String(idx + 1).padStart(2, '0')}A`;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="group relative flex-none w-[290px] sm:w-[340px] snap-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5B869] rounded-lg cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-[#E5B869]/85 mb-2 tabular-nums">
                  <span>{frameCode}</span>
                  <span className="text-[#9BB5A8]">{project.status[locale]}</span>
                </div>

                {/* Illuminated Film Cel */}
                <div className="relative aspect-[16/10] rounded-md overflow-hidden border border-white/15 bg-[#0D1724]">
                  <img
                    src={art.src}
                    alt={locale === 'zh' ? art.zhAlt : art.enAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:brightness-110 group-hover:saturate-110"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1724]/85 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300"
                  />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-serif text-lg font-semibold text-[#FAF6EE] truncate">
                        {project.name}
                      </div>
                      <div className="text-[11px] text-[#D8E2DC] truncate">
                        {locale === 'zh' ? project.zhSubtitle : project.enSubtitle}
                      </div>
                    </div>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#E5B869] text-[#141D1A] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom sprocket row */}
        <div className="h-6 border-t border-white/10 px-4 flex items-center justify-between">
          <div className="h-2.5 w-full filmstrip-sprockets opacity-85" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/**
 * Full-Bleed Miyazaki Storybook Poster Hero
 * Keeps the Kazuo Oga summer clouds & hillside observatory vivid and unobstructed.
 */
interface MiyazakiPosterHeroProps {
  backdropSrc: string;
  backdropAlt: string;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  tagline: string;
  chineseName: string;
  englishName: string;
  location: string;
  identity: string;
  intro: string;
  coreAxis: string;
}

export function MiyazakiPosterHero({
  backdropSrc,
  backdropAlt,
  locale,
  onLocaleChange,
  tagline,
  chineseName,
  englishName,
  location,
  identity,
  intro,
  coreAxis,
}: MiyazakiPosterHeroProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);

  return (
    <div ref={heroRef} className="px-3 sm:px-5 pt-3 sm:pt-4">
      <div className="relative max-w-[1380px] mx-auto min-h-[78svh] sm:min-h-[84svh] rounded-2xl sm:rounded-[26px] overflow-hidden border border-[#3F5E4D]/25 shadow-[0_24px_70px_-28px_rgba(29,43,36,0.35)] bg-[#14232E] flex flex-col justify-between">
        {/* Full-Bleed Vivid Hand-Painted Kazuo Oga Panorama */}
        <motion.img
          src={backdropSrc}
          alt={backdropAlt}
          referrerPolicy="no-referrer"
          style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        />

        {/* Measured Exhibition Scrim: Leaves top/middle summer sky & observatory vivid! */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1E2B]/55 via-transparent 38% to-[#0B1722]/92"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1722]/80 via-[#0B1722]/25 to-transparent"
        />

        {/* Top Exhibition Folio Utility Ribbon inside the poster frame */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 sm:px-10 pt-6 sm:pt-8">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#FAF6EE]/92">
            <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-[#FAF6EE]/95 border border-[#E5B869]/45 shadow-sm">
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/image_a9bf48f7.png`}
                alt="IVES Emblem"
                referrerPolicy="no-referrer"
                className="h-5 w-auto object-contain mix-blend-multiply"
              />
            </span>
            <span className="tracking-[0.2em] font-semibold text-[#F4D38B]">
              FOLIO 2026
            </span>
            <span aria-hidden="true" className="opacity-55">
              /
            </span>
            <span>
              {chineseName} · {englishName}
            </span>
            <span aria-hidden="true" className="hidden sm:inline opacity-55">
              ·
            </span>
            <span className="hidden sm:inline text-[#DCE8E0]">{location}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-1 rounded-lg bg-[#0D1A26]/65 backdrop-blur-md border border-white/20"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => onLocaleChange('en')}
                aria-pressed={locale === 'en'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === 'en'
                    ? 'bg-[#FAF6EE] text-[#14232E]'
                    : 'text-[#E7EFEA]/85 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLocaleChange('zh')}
                aria-pressed={locale === 'zh'}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === 'zh'
                    ? 'bg-[#FAF6EE] text-[#14232E]'
                    : 'text-[#E7EFEA]/85 hover:text-white'
                }`}
              >
                繁中
              </button>
            </div>
          </div>
        </div>

        {/* Right-Margin Japanese Vertical Typography (Tategaki) + Vermilion Hanko Seal */}
        <aside
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center gap-4 absolute right-9 top-1/2 -translate-y-1/2 z-10 px-3 py-5 rounded-xl bg-[#FAF6EE]/92 backdrop-blur-sm border border-[#3F5E4D]/25 shadow-lg"
        >
          <span
            className={`font-serif text-sm tracking-[0.26em] font-semibold text-[#1D2B24] ${
              locale === 'zh' ? 'tategaki' : 'tategaki-latin'
            }`}
          >
            {locale === 'zh' ? '生醫計算與人工智慧研究工坊' : 'ATELIER OF LIVING SYSTEMS'}
          </span>
          <span className="w-px h-6 bg-[#3F5E4D]/35" />
          <HankoSeal text="振瑋" size="md" />
        </aside>

        {/* Bottom-Left Monumental Editorial Cover Lockup */}
        <div className="relative z-10 px-6 sm:px-10 pb-8 sm:pb-11 pt-28 sm:pt-36 max-w-4xl">
          <ChapterReveal y={18} className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-serif italic text-[#F4D38B]">
              <span>“{tagline}”</span>
              <span aria-hidden="true" className="opacity-55">
                —
              </span>
              <span className="not-italic font-mono text-[11px] tracking-[0.16em] text-[#DCE8E0]">
                {identity}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-tight leading-[1.08] text-[#FAF6EE] text-balance drop-shadow-[0_2px_18px_rgba(7,15,24,0.45)]">
              {locale === 'zh'
                ? '以計算建模與生醫 AI，描繪理解生命的數位孿生。'
                : 'Crafting computational models and biomedical AI for living digital twins.'}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[#E7EFEA]/95 max-w-2xl">
              {intro}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <a
                href="#studio"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg bg-[#E5B869] hover:bg-[#f0ca82] text-[#14201C] transition-colors whitespace-nowrap shrink-0 shadow-md"
              >
                <span>
                  {locale === 'zh' ? '走進 3D 微縮研究工坊' : 'Enter 3D Research Atelier'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#works"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg bg-[#FAF6EE]/14 hover:bg-[#FAF6EE]/24 backdrop-blur-md border border-[#FAF6EE]/35 text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {locale === 'zh' ? '瀏覽 35mm 作品膠捲' : 'Browse 35mm Filmstrip'}
                </span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#cv"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-[#F4D38B] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>{locale === 'zh' ? 'LaTeX 履歷' : 'LaTeX CV'}</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#CFE0D6]/90">
              <span>{coreAxis}</span>
              <span className="lg:hidden inline-flex items-center gap-2">
                <HankoSeal text="振瑋" size="sm" />
              </span>
            </div>
          </ChapterReveal>
        </div>
      </div>
    </div>
  );
}
