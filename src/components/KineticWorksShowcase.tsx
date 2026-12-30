import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Box } from 'lucide-react';
import {
  type LabFocus,
  type Locale,
  type ProjectFilter,
  type SelectedProject,
} from '../data/masterProfile';
import { PROJECT_ARTWORK } from '../data/projectArtwork';
import { MitakaFilmstripReel } from './GhibliEditorialKit';
import {
  ChapterReveal,
  EDITORIAL_EASE,
  MagneticWrap,
  ParallaxMediaFrame,
  PointerSpotlightSurface,
} from './MotionPrimitives';

interface KineticWorksShowcaseProps {
  projects: SelectedProject[];
  locale: Locale;
  projectFilter: ProjectFilter;
  onFilterChange: (filter: ProjectFilter) => void;
  onSelectProject: (id: string) => void;
  onFocusLab: (focus: LabFocus) => void;
}

const PROJECT_FILTERS: { id: ProjectFilter; zh: string; en: string }[] = [
  { id: 'all', zh: '全部作品（8）', en: 'All Works (8)' },
  { id: 'biomedical', zh: '醫療與混合實境', en: 'Biomedical & MR' },
  { id: 'ai-systems', zh: 'AI 與深度學習', en: 'AI & Deep Learning' },
  { id: 'spatial-xr', zh: '嵌入式與應用實作', en: 'Embedded & Apps' },
];

function SpecimenVisualFallback({
  project,
  locale,
}: {
  project: SelectedProject;
  locale: Locale;
}) {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 bg-[#EFE8D8] border border-[#3F5E4D]/20 overflow-hidden">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#52695E]">
        <span>FOLIO SPECIMEN</span>
        <span className="text-[#A65B32]">{project.status[locale]}</span>
      </div>

      <svg viewBox="0 0 320 140" className="w-full h-28 my-2" aria-hidden="true">
        <rect
          x="20"
          y="18"
          width="112"
          height="104"
          rx="8"
          fill="none"
          stroke="currentColor"
          className="text-[#3F5E4D]/45"
          strokeWidth="1.2"
        />
        <line
          x1="36"
          y1="56"
          x2="112"
          y2="56"
          stroke="currentColor"
          className="text-[#A65B32]/65"
          strokeWidth="1.4"
        />
        <line
          x1="36"
          y1="78"
          x2="96"
          y2="78"
          stroke="currentColor"
          className="text-[#3F5E4D]/40"
          strokeWidth="1.2"
        />
        <line
          x1="132"
          y1="70"
          x2="196"
          y2="70"
          stroke="currentColor"
          className="text-[#A65B32]/65"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle
          cx="244"
          cy="70"
          r="42"
          fill="none"
          stroke="currentColor"
          className="text-[#3F5E4D]/50"
          strokeWidth="1.2"
        />
        <circle
          cx="244"
          cy="70"
          r="22"
          fill="currentColor"
          className="text-[#3F5E4D]/12"
        />
      </svg>

      <div className="space-y-1">
        <div className="font-serif text-xl font-semibold text-[#1D2B24]">
          {project.name}
        </div>
        <div className="text-[11px] font-mono text-[#3F5E4D] truncate">
          {project.technologies.join(' · ')}
        </div>
      </div>
    </div>
  );
}

export function KineticWorksShowcase({
  projects,
  locale,
  projectFilter,
  onFilterChange,
  onSelectProject,
  onFocusLab,
}: KineticWorksShowcaseProps) {
  const prefersReduced = useReducedMotion();

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return projects;
    return projects.filter((p) => p.category === projectFilter);
  }, [projects, projectFilter]);

  const flagshipMrCpr = useMemo(
    () => projects.find((p) => p.id === 'mr-cpr-training') ?? null,
    [projects]
  );
  const flagshipCardiac = useMemo(
    () => projects.find((p) => p.id === 'intelligent-heart-digital-twin') ?? null,
    [projects]
  );

  const ledgerProjects = useMemo(() => {
    if (projectFilter !== 'all') return filteredProjects;
    return projects.filter(
      (p) => p.id !== 'mr-cpr-training' && p.id !== 'intelligent-heart-digital-twin'
    );
  }, [filteredProjects, projectFilter, projects]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activePreviewProject = useMemo(() => {
    if (hoveredId) {
      const found = ledgerProjects.find((p) => p.id === hoveredId);
      if (found) return found;
    }
    return ledgerProjects[0] ?? null;
  }, [hoveredId, ledgerProjects]);

  const activePreviewArtwork = activePreviewProject
    ? PROJECT_ARTWORK[activePreviewProject.id]
    : undefined;

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* Exhibition Header + Sliding Filter Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <ChapterReveal className="space-y-4 max-w-2xl">
          <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
            {locale === 'zh'
              ? 'ROOM 02 · 作品畫冊與 35MM 膠捲展廳'
              : 'ROOM 02 · EXHIBITION FOLIO & 35MM ARCHIVE'}
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24] text-balance">
            {locale === 'zh'
              ? '從國際發表系統到實體硬體，以畫冊展演每一件真實創作。'
              : 'Peer-reviewed medical systems and hardware builds, curated like an exhibition monograph.'}
          </h2>
        </ChapterReveal>

        {/* Functional Filter Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#EFE8D8] border border-[#3F5E4D]/22 self-start lg:self-auto"
          role="tablist"
          aria-label={locale === 'zh' ? '作品領域篩選' : 'Filter works'}
        >
          {PROJECT_FILTERS.map((f) => {
            const isActive = projectFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  onFilterChange(f.id);
                  setHoveredId(null);
                }}
                className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3F5E4D] ${
                  isActive
                    ? 'text-[#FAF6EE]'
                    : 'text-[#4B6156] hover:text-[#1D2B24]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="works-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#2D5242]"
                  />
                )}
                <span className="relative z-10">{locale === 'zh' ? f.zh : f.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Signature Mitaka Museum 35mm Filmstrip Reel */}
      <ChapterReveal>
        <MitakaFilmstripReel
          projects={projects}
          locale={locale}
          onSelectProject={onSelectProject}
        />
      </ChapterReveal>

      {/* ASYMMETRIC MUSEUM MONOGRAPH PLATES (When viewing All Works) */}
      {projectFilter === 'all' && flagshipMrCpr && flagshipCardiac && (
        <div className="space-y-16 sm:space-y-24">
          {/* PLATE 01 — MR CPR Training (Large Hand-Painted Plate + Editorial Monograph Text) */}
          <ChapterReveal>
            <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-3">
                <PointerSpotlightSurface
                  onClick={() => onSelectProject(flagshipMrCpr.id)}
                  className="group cursor-pointer rounded-2xl overflow-hidden border border-[#3F5E4D]/25 bg-[#121F2B] shadow-[0_22px_60px_-28px_rgba(29,43,36,0.35)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    {PROJECT_ARTWORK[flagshipMrCpr.id] && (
                      <ParallaxMediaFrame
                        src={PROJECT_ARTWORK[flagshipMrCpr.id].src}
                        alt={
                          locale === 'zh'
                            ? PROJECT_ARTWORK[flagshipMrCpr.id].zhAlt
                            : PROJECT_ARTWORK[flagshipMrCpr.id].enAlt
                        }
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                </PointerSpotlightSurface>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif italic text-[#5B6F64]">
                  <span>
                    {locale === 'zh'
                      ? 'Fig. 01 — 混合實境 CPR 急救訓練工坊（IEEE ICCE-TW & KES 2026）'
                      : 'Fig. 01 — Mixed Reality CPR Coaching Atelier (IEEE ICCE-TW & KES 2026)'}
                  </span>
                  <span className="font-mono not-italic text-[11px] tabular-nums">
                    PLATE 01 / 2025–2026
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  <span className="text-[#A65B32] font-semibold">PLATE 01</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="text-[#2D5E4C]">{flagshipMrCpr.status[locale]}</span>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24]">
                  {flagshipMrCpr.name}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-[#3F5349]">
                  {flagshipMrCpr.summary[locale]}
                </p>

                <div className="py-4 border-y border-[#3F5E4D]/20 space-y-2.5">
                  <div className="text-[11px] font-mono tracking-wider text-[#A65B32]">
                    {locale === 'zh' ? '已驗證發表與展覽實績' : 'VERIFIED OUTPUTS'}
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#2D4036]">
                    {flagshipMrCpr.deliverables.map((d, i) => (
                      <li key={d.en} className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] text-[#A65B32] tabular-nums">
                          0{i + 1}.
                        </span>
                        <span>{d[locale]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <MagneticWrap>
                    <button
                      type="button"
                      onClick={() => onSelectProject(flagshipMrCpr.id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium rounded-lg bg-[#2D5242] hover:bg-[#224033] text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{locale === 'zh' ? '展開研究手記' : 'Read Monograph'}</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </MagneticWrap>

                  <button
                    type="button"
                    onClick={() => onFocusLab('spatial')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D5242] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'zh' ? '聚焦 3D 感測區' : 'Inspect 3D Station'}</span>
                  </button>
                </div>
              </div>
            </article>
          </ChapterReveal>

          {/* PLATE 02 — Intelligent Heart Digital Twin (Reversed Monograph Spread) */}
          <ChapterReveal delay={0.06}>
            <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  <span className="text-[#A65B32] font-semibold">PLATE 02</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="text-[#2D5E4C]">{flagshipCardiac.status[locale]}</span>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24]">
                  {flagshipCardiac.name}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-[#3F5349]">
                  {flagshipCardiac.summary[locale]}
                </p>

                <div className="py-4 border-y border-[#3F5E4D]/20 space-y-2">
                  <div className="text-[11px] font-mono tracking-wider text-[#A65B32]">
                    {locale === 'zh' ? '計算建模與訊號管線' : 'METHODOLOGY & PIPELINE'}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#2D4036]">
                    {flagshipCardiac.architecture[locale]}
                  </p>
                </div>

                <p className="text-xs font-mono text-[#52695E]">
                  {flagshipCardiac.technologies.join(' · ')}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <MagneticWrap>
                    <button
                      type="button"
                      onClick={() => onSelectProject(flagshipCardiac.id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium rounded-lg bg-[#2D5242] hover:bg-[#224033] text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{locale === 'zh' ? '檢視心臟模型細節' : 'Explore Cardiac Study'}</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </MagneticWrap>

                  <button
                    type="button"
                    onClick={() => onFocusLab('cardiac')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D5242] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'zh' ? '檢視 3D 跳動心臟' : 'Focus 3D Heart'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3 order-1 lg:order-2">
                <PointerSpotlightSurface
                  onClick={() => onSelectProject(flagshipCardiac.id)}
                  className="group cursor-pointer rounded-2xl overflow-hidden border border-[#3F5E4D]/25 bg-[#121F2B] shadow-[0_22px_60px_-28px_rgba(29,43,36,0.35)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    {PROJECT_ARTWORK[flagshipCardiac.id] && (
                      <ParallaxMediaFrame
                        src={PROJECT_ARTWORK[flagshipCardiac.id].src}
                        alt={
                          locale === 'zh'
                            ? PROJECT_ARTWORK[flagshipCardiac.id].zhAlt
                            : PROJECT_ARTWORK[flagshipCardiac.id].enAlt
                        }
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                </PointerSpotlightSurface>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif italic text-[#5B6F64]">
                  <span>
                    {locale === 'zh'
                      ? 'Fig. 02 — 個人化心臟數位孿生觀測書齋（IFMIA 2026 Poster）'
                      : 'Fig. 02 — Personalized Cardiac Digital Twin Study (IFMIA 2026 Poster)'}
                  </span>
                  <span className="font-mono not-italic text-[11px] tabular-nums">
                    PLATE 02 / IFMIA 2026
                  </span>
                </div>
              </div>
            </article>
          </ChapterReveal>
        </div>
      )}

      {/* INTERACTIVE CATALOG LEDGER WITH STICKY FRAMED PREVIEW PLATE */}
      <ChapterReveal className="pt-8 border-t border-[#3F5E4D]/22 space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D2B24]">
              {projectFilter === 'all'
                ? locale === 'zh'
                  ? '延伸工程與實作目錄 · Studio Index'
                  : 'Complete Studio Index'
                : locale === 'zh'
                  ? '篩選作品目錄 · Curated Index'
                  : 'Filtered Studio Index'}
            </h3>
            <p className="text-xs text-[#52695E]">
              {locale === 'zh'
                ? '滑鼠移過或點選條目即可切換右側圖版，點擊開啟完整案例。'
                : 'Hover any entry to reveal its exhibition plate, or click to open the full case study.'}
            </p>
          </div>
          <span className="text-xs font-mono text-[#52695E] tabular-nums">
            {String(ledgerProjects.length).padStart(2, '0')} ENTRIES
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 7 Columns: Unboxed Monograph Index */}
          <div className="lg:col-span-7 divide-y divide-[#3F5E4D]/20 border-y border-[#3F5E4D]/20">
            {ledgerProjects.map((project, idx) => {
              const isHighlighted = activePreviewProject?.id === project.id;
              const numOffset = projectFilter === 'all' ? idx + 3 : idx + 1;
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(project.id)}
                  onFocus={() => setHoveredId(project.id)}
                  onClick={() => onSelectProject(project.id)}
                  className={`group w-full text-left py-6 px-3 -mx-3 rounded-xl transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3F5E4D] ${
                    isHighlighted ? 'bg-[#EFE8D8]/85' : 'hover:bg-[#EFE8D8]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-serif text-xl sm:text-2xl font-semibold tabular-nums transition-colors ${
                          isHighlighted ? 'text-[#A65B32]' : 'text-[#6B7E74]'
                        }`}
                      >
                        {String(numOffset).padStart(2, '0')}.
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h4 className="font-serif text-xl sm:text-2xl font-semibold text-[#1D2B24] group-hover:text-[#2D5E4C] transition-colors">
                            {project.name}
                          </h4>
                          <span className="text-[11px] font-mono text-[#A65B32]">
                            {project.status[locale]}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#4A5E54] line-clamp-2 leading-relaxed">
                          {locale === 'zh' ? project.zhSubtitle : project.enSubtitle}
                        </p>
                        <p className="text-[11px] font-mono text-[#62776C] pt-0.5 truncate">
                          {project.technologies.slice(0, 4).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      className={`w-5 h-5 shrink-0 mt-1 transition-all duration-200 ${
                        isHighlighted
                          ? 'text-[#A65B32] translate-x-0.5 -translate-y-0.5'
                          : 'text-[#6B7E74] group-hover:text-[#1D2B24]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 5 Columns: Sticky Framed Gallery Plate */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            {activePreviewProject && (
              <div className="p-3 rounded-2xl bg-[#EFE8D8] border border-[#3F5E4D]/22 shadow-lg space-y-4">
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#13202B]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreviewProject.id}
                      initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="w-full h-full"
                    >
                      {activePreviewArtwork ? (
                        <img
                          src={activePreviewArtwork.src}
                          alt={
                            locale === 'zh'
                              ? activePreviewArtwork.zhAlt
                              : activePreviewArtwork.enAlt
                          }
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <SpecimenVisualFallback
                          project={activePreviewProject}
                          locale={locale}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="px-2 pb-2 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#A65B32]">
                      {activePreviewProject.status[locale]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProject(activePreviewProject.id)}
                      className="inline-flex items-center gap-1 text-[#2D5242] hover:underline cursor-pointer"
                    >
                      <span>{locale === 'zh' ? '完整案例' : 'Open Monograph'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-[#1D2B24]">
                    {activePreviewProject.name}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#4A5E54]">
                    {activePreviewProject.summary[locale]}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </ChapterReveal>
    </div>
  );
}
