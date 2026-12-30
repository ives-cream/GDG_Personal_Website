import { useEffect, useMemo, useState } from 'react';
import { ArrowUp, ArrowUpRight, Box, Globe, Menu, X } from 'lucide-react';
import {
  CERTIFICATIONS,
  EARLIER_PROJECTS,
  EDUCATION_JOURNEY,
  HERO_FACTS,
  MASTER_IDENTITY,
  PUBLICATIONS,
  RESEARCH_DOMAINS,
  SELECTED_PROJECTS,
  SKILL_GROUPS,
  TEACHING_COMMUNITY,
  type LabFocus,
  type Locale,
  type ProjectFilter,
} from './data/masterProfile';
import { GHIBLI_BACKDROPS } from './data/projectArtwork';
import { BiomedicalTelemetryPanel } from './components/BiomedicalTelemetryPanel';
import { ContactSection } from './components/ContactSection';
import { BotanicalDivider, SunlitMotesOverlay } from './components/GhibliAtmosphere';
import {
  HankoSeal,
  MiyazakiPosterHero,
  PaperGrainLayer,
} from './components/GhibliEditorialKit';
import { KineticWorksShowcase } from './components/KineticWorksShowcase';
import { LatexResumeSection } from './components/LatexResumeSection';
import { MiniatureLab3D } from './components/MiniatureLab3D';
import {
  ChapterReveal,
  MagneticWrap,
  ScrollProgressHairline,
} from './components/MotionPrimitives';
import { ProjectCaseModal } from './components/ProjectCaseModal';
import { ResearchAssistantSection } from './components/ResearchAssistantSection';
import { WorldJourneyMap } from './components/WorldJourneyMap';

const LOCALE_STORAGE_KEY = 'ives-portfolio-locale-v2';

const MARQUEE_ITEMS = [
  'Curiosity into reality.',
  'Neuroscience × Cardiovascular × Computational Modeling',
  'IEEE ICCE-TW 2026 Oral (pp. 697–698)',
  'IFMIA 2026 Poster',
  'KES 2026 Dublin · ScienceDirect',
  'Healthcare Expo Taiwan 2025 · MR CPR Training · Cardiac Digital Twin',
];

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [labFocus, setLabFocus] = useState<LabFocus>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-Hant' : 'en';
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage write errors
    }
  }, [locale]);

  const navLinks = useMemo(
    () => [
      { href: '#studio', label: locale === 'zh' ? '3D 工坊' : '3D Atelier' },
      { href: '#works', label: locale === 'zh' ? '作品畫冊' : 'Works' },
      { href: '#research', label: locale === 'zh' ? '研究手札' : 'Research' },
      { href: '#publications', label: locale === 'zh' ? '學術發表' : 'Papers' },
      { href: '#cv', label: locale === 'zh' ? 'LaTeX 履歷' : 'CV' },
    ],
    [locale]
  );

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return SELECTED_PROJECTS;
    return SELECTED_PROJECTS.filter((p) => p.category === projectFilter);
  }, [projectFilter]);

  const activeProjectIndex = useMemo(() => {
    if (!activeProjectId) return -1;
    const inFiltered = filteredProjects.findIndex((p) => p.id === activeProjectId);
    if (inFiltered >= 0) return inFiltered;
    return SELECTED_PROJECTS.findIndex((p) => p.id === activeProjectId);
  }, [activeProjectId, filteredProjects]);

  const modalProjectList = useMemo(() => {
    if (!activeProjectId) return filteredProjects;
    const inFiltered = filteredProjects.some((p) => p.id === activeProjectId);
    return inFiltered ? filteredProjects : SELECTED_PROJECTS;
  }, [activeProjectId, filteredProjects]);

  const activeProject =
    activeProjectIndex >= 0 ? modalProjectList[activeProjectIndex] : null;

  const handlePrevProject = () => {
    if (modalProjectList.length === 0 || activeProjectIndex < 0) return;
    const prevIdx =
      (activeProjectIndex - 1 + modalProjectList.length) % modalProjectList.length;
    setActiveProjectId(modalProjectList[prevIdx].id);
  };

  const handleNextProject = () => {
    if (modalProjectList.length === 0 || activeProjectIndex < 0) return;
    const nextIdx = (activeProjectIndex + 1) % modalProjectList.length;
    setActiveProjectId(modalProjectList[nextIdx].id);
  };

  const handleFocusLabZone = (nextFocus: LabFocus) => {
    setLabFocus(nextFocus);
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    setMobileMenuOpen(false);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#F7F2E8] text-[#1D2B24]">
      {/* Tactile Analog Watercolor Paper Fiber Overlay */}
      <PaperGrainLayer />

      {/* Strict 3-Zone Top Bar Contract + Botanical Scroll Hairline */}
      <header className="sticky top-0 z-40 h-16 bg-[#F7F2E8]/94 backdrop-blur-md border-b border-[#3F5E4D]/18 print:hidden">
        <div className="max-w-6xl mx-auto h-full px-6 sm:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-lg font-serif font-bold tracking-[0.26em] text-[#1D2B24] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F5E4D] rounded"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/image_a9bf48f7.png`}
              alt="IVES Logo"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain mix-blend-multiply"
            />
            <span>{MASTER_IDENTITY.brand}</span>
          </a>

          <nav
            aria-label={locale === 'zh' ? '主導覽列' : 'Primary Navigation'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5E54]"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#1D2B24] underline-offset-8 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F5E4D] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <MagneticWrap strength={0.18}>
              <button
                type="button"
                onClick={scrollToContact}
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-medium rounded-lg bg-[#2D5242] text-[#FAF6EE] hover:bg-[#224033] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F5E4D]"
              >
                {locale === 'zh' ? '聯絡合作' : 'Contact'}
              </button>
            </MagneticWrap>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? '關閉選單' : '開啟選單'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1D2B24] hover:bg-[#3F5E4D]/10 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <ScrollProgressHairline />

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-[#3F5E4D]/20 bg-[#F7F2E8] px-6 py-4 space-y-3 shadow-xl">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-medium text-[#1D2B24] hover:text-[#A65B32]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#3F5E4D]/20 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#3F5E4D]/25 text-[#1D2B24] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locale === 'zh' ? 'EN' : '繁中'}</span>
              </button>
              <button
                type="button"
                onClick={scrollToContact}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#2D5242] text-[#FAF6EE] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'zh' ? '聯絡合作' : 'Contact'}
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ================================================================= */}
        {/* COVER ACT · FULL-BLEED MIYAZAKI STORYBOOK EXHIBITION POSTER HERO  */}
        {/* ================================================================= */}
        <section className="relative pb-12 sm:pb-16 print:hidden">
          <MiyazakiPosterHero
            backdropSrc={GHIBLI_BACKDROPS.skyAtelier.src}
            backdropAlt={
              locale === 'zh'
                ? GHIBLI_BACKDROPS.skyAtelier.zhAlt
                : GHIBLI_BACKDROPS.skyAtelier.enAlt
            }
            locale={locale}
            onLocaleChange={setLocale}
            tagline={MASTER_IDENTITY.tagline}
            chineseName={MASTER_IDENTITY.chineseName}
            englishName={MASTER_IDENTITY.englishName}
            location={MASTER_IDENTITY.location[locale]}
            identity={MASTER_IDENTITY.identity}
            intro={MASTER_IDENTITY.intro[locale]}
            coreAxis={MASTER_IDENTITY.coreAxis}
          />

          {/* 4-Column Unboxed Museum Accession Summary Strip */}
          <div className="max-w-6xl mx-auto px-6 sm:px-8 pt-10 sm:pt-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pb-2 border-b border-[#3F5E4D]/22">
              {HERO_FACTS.map((fact, idx) => (
                <ChapterReveal
                  key={fact.value.en}
                  delay={idx * 0.06}
                  y={14}
                  className="pb-6 space-y-1.5"
                >
                  <div className="text-[11px] font-mono text-[#A65B32] tabular-nums">
                    ACC. 0{idx + 1}
                  </div>
                  <div className="font-serif text-2xl sm:text-[26px] font-semibold tabular-nums tracking-tight text-[#1D2B24]">
                    {fact.value[locale]}
                  </div>
                  <p className="text-xs leading-relaxed text-[#4E6358]">
                    {fact.label[locale]}
                  </p>
                </ChapterReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ROOM 01 · FULL-WIDTH INTERACTIVE 3D MINIATURE ATELIER PAVILION    */}
        {/* ================================================================= */}
        <section
          id="studio"
          className="py-20 sm:py-28 ghibli-linen border-y border-[#3F5E4D]/20 scroll-mt-16 print:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <ChapterReveal className="lg:col-span-7 space-y-3">
                <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                  {locale === 'zh'
                    ? 'ROOM 01 · 互動式 3D 微縮研究工坊'
                    : 'ROOM 01 · INTERACTIVE 3D MINIATURE ATELIER'}
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24] text-balance">
                  {locale === 'zh'
                    ? '像走進三鷹工坊般，親手轉動、展開與探索每一處研究細節。'
                    : 'Orbit, click, and explode the layers of a living biomedical engineering diorama.'}
                </h2>
              </ChapterReveal>

              {/* Museum Exhibit Accession Spec Ledger */}
              <ChapterReveal
                delay={0.08}
                className="lg:col-span-5 grid grid-cols-2 gap-x-6 gap-y-3 pt-4 border-t border-[#3F5E4D]/25 text-xs"
              >
                <div>
                  <div className="font-mono text-[10px] tracking-wider text-[#62776C]">
                    {locale === 'zh' ? '展品媒材' : 'MEDIUM'}
                  </div>
                  <div className="font-medium text-[#1D2B24] mt-0.5">
                    Three.js · GLSL · PBR
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-wider text-[#62776C]">
                    {locale === 'zh' ? '三大聚焦工位' : 'STATIONS'}
                  </div>
                  <div className="font-medium text-[#1D2B24] mt-0.5">
                    {locale === 'zh'
                      ? '心臟孿生 · AI 書桌 · MR 訓練台'
                      : 'Cardiac · AI Desk · MR CPR Bay'}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="font-mono text-[10px] tracking-wider text-[#62776C]">
                    {locale === 'zh' ? '觀展指引' : 'CURATORIAL GUIDE'}
                  </div>
                  <div className="text-[#4A5E54] mt-0.5">
                    {locale === 'zh'
                      ? '拖曳旋轉視角、點擊任一工位特寫檢視，或拉動「結構展開」滑桿欣賞光學心肌與感測結構。'
                      : 'Drag to orbit, click any station to zoom in, or scrub the Explode control to inspect internal optical layers.'}
                  </div>
                </div>
              </ChapterReveal>
            </div>

            {/* Gallery-Framed Full-Width 3D Diorama Vitrine */}
            <ChapterReveal y={20}>
              <div className="p-2.5 sm:p-3.5 rounded-[22px] bg-[#FAF6EE] border border-[#3F5E4D]/22 shadow-[0_24px_65px_-28px_rgba(29,43,36,0.3)]">
                <MiniatureLab3D
                  focus={labFocus}
                  onFocusChange={setLabFocus}
                  theme="light"
                  locale={locale}
                />
              </div>
            </ChapterReveal>
          </div>
        </section>

        {/* Quiet Editorial Ribbon */}
        <div
          aria-hidden="true"
          className="border-b border-[#3F5E4D]/20 bg-[#1D2B24] text-[#E7EFEA] py-3.5 overflow-hidden select-none print:hidden"
        >
          <div className="flex w-max animate-editorial-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8 text-xs font-mono">
                {MARQUEE_ITEMS.map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="inline-flex items-center gap-8 whitespace-nowrap"
                  >
                    <span>{item}</span>
                    <span className="text-[#E5B869]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ================================================================= */}
        {/* ROOM 02 · 35MM FILMSTRIP & MONOGRAPH WORKS EXHIBITION             */}
        {/* ================================================================= */}
        <section
          id="works"
          className="py-24 sm:py-32 ghibli-paper scroll-mt-16 print:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
            <KineticWorksShowcase
              projects={SELECTED_PROJECTS}
              locale={locale}
              projectFilter={projectFilter}
              onFilterChange={setProjectFilter}
              onSelectProject={setActiveProjectId}
              onFocusLab={handleFocusLabZone}
            />

            {/* Compact Signal & Communications Lab Archive */}
            <ChapterReveal className="pt-10 border-t border-[#3F5E4D]/22 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1D2B24]">
                  {locale === 'zh'
                    ? '底層訊號與通訊實驗室紀錄 · Engineering Lab Archive'
                    : 'Signal & Communications Lab Archive'}
                </h3>
                <span className="text-xs font-mono text-[#52695E]">
                  {locale === 'zh' ? '2 項訊號與嵌入式通訊紀錄' : '2 Signal & Comms Lab Builds'}
                </span>
              </div>

              <div className="divide-y divide-[#3F5E4D]/20 border-y border-[#3F5E4D]/20">
                {EARLIER_PROJECTS.map((item) => (
                  <div
                    key={item.name}
                    className="py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline text-sm"
                  >
                    <div className="md:col-span-4 font-serif text-lg font-semibold text-[#1D2B24]">
                      {item.name}
                    </div>
                    <div className="md:col-span-5 text-[#4A5E54]">
                      {locale === 'zh' ? item.zhDescription : item.enDescription}
                    </div>
                    <div className="md:col-span-3 md:text-right font-mono text-xs text-[#2D5E4C]">
                      {item.technologies.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </ChapterReveal>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ROOM 03 · RESEARCH MONOGRAPH WITH JAPANESE MA & DROP-CAP ESSAY    */}
        {/* ================================================================= */}
        <section
          id="research"
          className="py-24 sm:py-32 ghibli-meadow-mist border-y border-[#3F5E4D]/20 scroll-mt-16 print:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Left 5 Columns: Sticky Editorial Monograph Intro with Drop Cap */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                <ChapterReveal className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                      {locale === 'zh'
                        ? 'ROOM 03 · 研究手札與核心主軸'
                        : 'ROOM 03 · RESEARCH FIELD NOTES'}
                    </p>
                    <HankoSeal text="研究" size="sm" />
                  </div>

                  <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24] text-balance">
                    {locale === 'zh'
                      ? '跨越計算神經科學、心血管工程與數位孿生。'
                      : 'Bridging computational neuroscience, cardiovascular engineering, and digital twins.'}
                  </h2>

                  <p className="text-sm sm:text-base leading-[1.85] text-[#3B4F45] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#A65B32]">
                    {locale === 'zh'
                      ? '研究不該只停留在靜態論文數據。我致力於串聯生理訊號建模、深度學習與嵌入式混合實境互動，像工匠雕琢精密儀器般，將複雜的人體生理動態轉化為可感知、可驗證的工程系統。'
                      : 'Research should live beyond static benchmarks. I unite physiological modeling, deep learning, and embedded mixed reality interfaces to turn complex human dynamics into verifiable, compassionate systems.'}
                  </p>
                </ChapterReveal>

                <ChapterReveal
                  delay={0.1}
                  className="pt-6 border-t border-[#3F5E4D]/25 space-y-2"
                >
                  <div className="text-[11px] font-mono tracking-wider text-[#62776C]">
                    {locale === 'zh' ? '長期核心研究主軸' : 'LONG-TERM CORE AXIS'}
                  </div>
                  <p className="font-mono text-xs sm:text-sm font-semibold text-[#1D2B24]">
                    {MASTER_IDENTITY.coreAxis}
                  </p>
                </ChapterReveal>
              </div>

              {/* Right 6 Columns: Unboxed Numbered Curatorial Ledger + Vertical Margin Note */}
              <div className="lg:col-span-6 border-t border-[#3F5E4D]/25">
                {RESEARCH_DOMAINS.map((domain, idx) => (
                  <ChapterReveal
                    key={domain.id}
                    delay={idx * 0.05}
                    y={18}
                    className="group py-8 border-b border-[#3F5E4D]/22 transition-colors hover:border-b-[#2D5242]"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                      <div className="sm:col-span-2 flex items-center justify-between sm:block">
                        <span className="font-serif text-3xl sm:text-4xl font-semibold tabular-nums text-[#1D2B24] group-hover:text-[#A65B32] transition-colors">
                          {domain.index}
                        </span>
                        <span className="sm:hidden text-[11px] font-mono text-[#A65B32]">
                          {domain.coreAxis
                            ? locale === 'zh'
                              ? '核心主軸'
                              : 'Core Axis'
                            : locale === 'zh'
                              ? '支撐技術'
                              : 'Foundation'}
                        </span>
                      </div>

                      <div className="sm:col-span-10 space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-2xl font-semibold tracking-tight text-[#1D2B24]">
                              {locale === 'zh' ? domain.zhTitle : domain.title}
                            </h3>
                            <p className="text-xs font-mono text-[#62776C] mt-0.5">
                              {locale === 'zh' ? domain.title : domain.zhTitle}
                            </p>
                          </div>
                          <span className="hidden sm:inline text-[11px] font-mono text-[#A65B32]">
                            {domain.coreAxis
                              ? locale === 'zh'
                                ? '核心研究主軸'
                                : 'Core Axis'
                              : locale === 'zh'
                                ? '系統支撐領域'
                                : 'Supporting Stack'}
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed text-[#455A50]">
                          {domain.description[locale]}
                        </p>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-mono text-[#5B7065]">
                            {domain.keywords.join(' · ')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFocusLabZone(domain.labFocus)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D5242] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Box className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {locale === 'zh' ? '聚焦 3D 工坊' : 'Focus 3D Atelier'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </ChapterReveal>
                ))}
              </div>

              {/* Right 1 Column: Japanese Editorial Vertical Margin Annotation (Tategaki) */}
              <div
                aria-hidden="true"
                className="hidden lg:flex lg:col-span-1 flex-col items-center pt-2 select-none"
              >
                <span
                  className={`font-serif text-xs tracking-[0.28em] text-[#62776C] ${
                    locale === 'zh' ? 'tategaki' : 'tategaki-latin'
                  }`}
                >
                  {locale === 'zh'
                    ? '四大研究領域・計算建模與生醫系統'
                    : 'FOUR PILLARS OF COMPUTATIONAL MEDICINE'}
                </span>
              </div>
            </div>

            <BotanicalDivider
              variant="paper"
              label={
                locale === 'zh'
                  ? '生理訊號觀測台 · Atelier Telemetry'
                  : 'Atelier Physiological Observatory'
              }
            />

            {/* Sunlit Parchment & Brass Telemetry Observatory */}
            <ChapterReveal>
              <BiomedicalTelemetryPanel locale={locale} onFocusLab={handleFocusLabZone} />
            </ChapterReveal>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ROOM 04 · PEER-REVIEWED PUBLICATIONS MONOGRAPH                    */}
        {/* ================================================================= */}
        <section
          id="publications"
          className="py-24 sm:py-32 bg-[#FFFDF8] arch-grid-paper scroll-mt-16 print:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-14">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <ChapterReveal className="space-y-4 max-w-2xl">
                <p className="text-xs font-mono tracking-[0.18em] text-[#A65B32]">
                  {locale === 'zh'
                    ? 'ROOM 04 · 國際學術論文與發表年鑑'
                    : 'ROOM 04 · PUBLICATIONS & PRESENTATIONS'}
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1D2B24] text-balance">
                  {locale === 'zh'
                    ? '經正式審查之國際研討會發表與刊登成果。'
                    : 'Peer-reviewed international conference papers and published proceedings.'}
                </h2>
              </ChapterReveal>
              <p className="text-xs font-mono text-[#5B7065]">
                IEEE ICCE-TW · IFMIA · KES DUBLIN · 2026
              </p>
            </div>

            <div className="divide-y divide-[#3F5E4D]/22 border-y border-[#3F5E4D]/22">
              {PUBLICATIONS.map((pub, idx) => (
                <ChapterReveal key={pub.id} delay={idx * 0.07} y={18}>
                  <article className="py-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10 items-start">
                    <div className="md:col-span-3 space-y-1.5">
                      <div className="font-serif italic text-4xl font-semibold tabular-nums text-[#1D2B24]">
                        {pub.year}
                      </div>
                      <div className="text-xs font-mono font-semibold text-[#A65B32]">
                        {pub.outcome[locale]}
                      </div>
                      <div className="text-xs text-[#52695E]">{pub.venue}</div>
                    </div>

                    <div className="md:col-span-9 space-y-3">
                      <h3 className="font-serif text-2xl sm:text-[30px] font-semibold leading-snug text-[#1D2B24]">
                        {pub.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#455A50]">
                        {pub.note[locale]}
                      </p>
                      {pub.doi && pub.doiUrl && (
                        <div className="pt-2">
                          <MagneticWrap strength={0.14}>
                            <a
                              href={pub.doiUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#2D5E4C] hover:text-[#A65B32] underline underline-offset-4"
                            >
                              <span>DOI: {pub.doi}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </MagneticWrap>
                        </div>
                      )}
                      {pub.linkLabel && pub.linkUrl && (
                        <div className="pt-2">
                          <MagneticWrap strength={0.14}>
                            <a
                              href={pub.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#2D5E4C] hover:text-[#A65B32] underline underline-offset-4"
                            >
                              <span>{pub.linkLabel}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </MagneticWrap>
                        </div>
                      )}
                    </div>
                  </article>
                </ChapterReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ROOM 05 · ONE-PAGE LATEX CV ON ARCHIVAL DRAFTING DESK             */}
        {/* ================================================================= */}
        <div className="ghibli-linen print:bg-white print:text-slate-900">
          <LatexResumeSection locale={locale} onOpenProject={setActiveProjectId} />
        </div>

        {/* ================================================================= */}
        {/* ROOM 06 · FOUNDER GREENHOUSE STORY & CREDENTIALS MONOGRAPH        */}
        {/* ================================================================= */}
        <section
          id="journey"
          className="py-24 sm:py-32 ghibli-paper border-t border-[#3F5E4D]/20 scroll-mt-16 print:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
            {/* Full-Bleed Miyazaki Greenhouse Balcony & Golden Meadow Panoramic Spread */}
            <ChapterReveal>
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-[22px] border border-[#3F5E4D]/25 shadow-[0_24px_65px_-28px_rgba(29,43,36,0.35)] bg-[#14232E] min-h-[420px] sm:min-h-[480px] flex items-end">
                  <img
                    src={GHIBLI_BACKDROPS.founderMeadow.src}
                    alt={
                      locale === 'zh'
                        ? GHIBLI_BACKDROPS.founderMeadow.zhAlt
                        : GHIBLI_BACKDROPS.founderMeadow.enAlt
                    }
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Scrim concentrates softly along bottom so the sunlit meadow & golden sky glow cleanly */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C1922]/94 via-[#0C1922]/45 48% to-transparent"
                  />
                  <SunlitMotesOverlay tone="twilight" />

                  <div className="relative z-10 w-full p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
                    <div className="lg:col-span-6 space-y-3">
                      <p className="text-xs font-mono tracking-[0.18em] text-[#F4D38B]">
                        {locale === 'zh'
                          ? 'ROOM 06 · 創辦人視角與長期願景'
                          : 'ROOM 06 · FOUNDER PERSPECTIVE & MISSION'}
                      </p>
                      <h2 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.06] text-[#FAF6EE] text-balance">
                        {locale === 'zh'
                          ? '讓好奇心成為真實世界的解方。'
                          : 'Curiosity into reality.'}
                      </h2>
                    </div>
                    <div className="lg:col-span-6 space-y-3.5">
                      <p className="text-sm sm:text-base leading-relaxed text-[#EDF3EF]">
                        {MASTER_IDENTITY.aboutStory[locale]}
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#CFE0D6] pt-3 border-t border-white/20">
                        {MASTER_IDENTITY.futureVision[locale]}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif italic text-[#5B6F64]">
                  <span>
                    {locale === 'zh'
                      ? 'Fig. 03 — 山丘溫室露台手記：以好奇心為羅盤，走向結合電腦科學與生物醫學的未來。'
                      : 'Fig. 03 — Hillside Greenhouse Balcony: Navigating with curiosity toward the frontier of CS and biomedicine.'}
                  </span>
                  <span className="font-mono not-italic text-[11px]">COLOPHON PLATE</span>
                </div>
              </div>
            </ChapterReveal>

            <BotanicalDivider
              variant="paper"
              label={locale === 'zh' ? '學歷、認證與技術光譜' : 'Credentials & Technical Spectrum'}
            />

            {/* Asymmetric Monograph Split: Education & Certifications */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <ChapterReveal className="lg:col-span-6 space-y-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                    {locale === 'zh'
                      ? '學歷與實驗室歷程 · Education'
                      : 'Education & Research Lab'}
                  </h3>
                  <span className="text-xs font-mono text-[#5B7065] tabular-nums">
                    2019 — PRESENT
                  </span>
                </div>

                <ol className="divide-y divide-[#3F5E4D]/22 border-y border-[#3F5E4D]/22">
                  {EDUCATION_JOURNEY.map((edu) => (
                    <li key={edu.period} className="py-6 space-y-1.5">
                      <div className="font-mono text-xs font-semibold tabular-nums text-[#A65B32]">
                        {edu.period}
                      </div>
                      <h4 className="font-serif text-xl font-semibold text-[#1D2B24]">
                        {edu.degree[locale]}
                      </h4>
                      <p className="text-xs text-[#4E6358]">{edu.school[locale]}</p>
                      {edu.highlights && (
                        <p className="text-xs font-medium text-[#2D5E4C] pt-1">
                          {edu.highlights[locale]}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </ChapterReveal>

              <ChapterReveal delay={0.08} className="lg:col-span-6 space-y-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                    {locale === 'zh' ? '專業認證 · Certifications' : 'Professional Certifications'}
                  </h3>
                  <span className="text-xs font-mono text-[#5B7065]">4 VERIFIED</span>
                </div>

                <div className="divide-y divide-[#3F5E4D]/22 border-y border-[#3F5E4D]/22">
                  {CERTIFICATIONS.map((cert) => (
                    <div key={cert.title} className="py-5 space-y-1">
                      <div className="font-serif text-lg font-semibold text-[#1D2B24]">
                        {cert.title}
                      </div>
                      <div className="text-xs font-mono text-[#A65B32]">
                        {cert.issuer[locale]}
                      </div>
                      <p className="text-xs leading-relaxed text-[#4E6358]">
                        {cert.detail[locale]}
                      </p>
                    </div>
                  ))}
                </div>
              </ChapterReveal>
            </div>

            {/* Teaching & Community — 4-Column Hairline Architectural Columns */}
            <ChapterReveal className="space-y-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                  {locale === 'zh'
                    ? '教學與社群貢獻 · Teaching & Community'
                    : 'Teaching & Community Leadership'}
                </h3>
                <span className="text-xs font-mono text-[#5B7065]">
                  STEM · GDG ON CAMPUS · LAB MENTORING
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#3F5E4D]/22">
                {TEACHING_COMMUNITY.map((item) => (
                  <div
                    key={item.index}
                    className="py-6 md:pr-6 lg:border-r lg:last:border-r-0 lg:px-6 lg:first:pl-0 border-b border-[#3F5E4D]/22 space-y-2.5"
                  >
                    <div className="font-mono text-xs font-semibold tabular-nums text-[#A65B32]">
                      {item.index}
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-[#1D2B24]">
                      {item.title[locale]}
                    </h4>
                    <p className="text-xs leading-relaxed text-[#4E6358]">
                      {item.detail[locale]}
                    </p>
                  </div>
                ))}
              </div>
            </ChapterReveal>

            {/* Technical Skills 10-Domain Ledger */}
            <ChapterReveal className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold text-[#1D2B24]">
                  {locale === 'zh'
                    ? '十大技術領域光譜 · Technical Skills'
                    : 'Technical Skills Matrix'}
                </h3>
                <span className="text-xs font-mono text-[#5B7065]">10 DOMAINS</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-[#3F5E4D]/22">
                {SKILL_GROUPS.map((group) => (
                  <div
                    key={group.domain}
                    className="py-4 border-b border-[#3F5E4D]/22 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                  >
                    <div className="text-sm font-semibold text-[#1D2B24] shrink-0">
                      {locale === 'zh' ? `${group.zhDomain} · ${group.domain}` : group.domain}
                    </div>
                    <div className="text-xs font-mono text-[#4E6358] sm:text-right leading-relaxed">
                      {group.skills.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </ChapterReveal>
          </div>
        </section>

        {/* ================================================================= */}
        {/* ROOM 07 · WORLD ATLAS & HORIZON (TAINAN -> MIT)                   */}
        {/* ================================================================= */}
        <WorldJourneyMap locale={locale} />

        {/* ================================================================= */}
        {/* ROOM 08 & 09 · ATELIER RESEARCH STUDY & CORRESPONDENCE POSTCARD   */}
        {/* ================================================================= */}
        <div className="print:hidden">
          <ResearchAssistantSection locale={locale} />
          <ContactSection locale={locale} />
        </div>
      </main>

      {/* Japanese Monograph Colophon Footer with User Golden Logo & Vermilion Hanko Seal */}
      <footer className="bg-[#E8DEC9] border-t border-[#3F5E4D]/25 py-12 print:hidden">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#45584E]">
          <div className="flex items-center gap-4">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/image_a9bf48f7.png`}
              alt="IVES Official Logo"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <HankoSeal text="振瑋" size="md" />
            <div className="space-y-1">
              <div className="font-serif text-base font-semibold text-[#1D2B24] tracking-wide">
                {MASTER_IDENTITY.brand} · {MASTER_IDENTITY.chineseName} ({MASTER_IDENTITY.englishName})
              </div>
              <div className="font-mono text-[11px] text-[#5B7065]">
                © {new Date().getFullYear()} {MASTER_IDENTITY.tagline} · Tainan, Taiwan
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-medium text-[#2F443A]">
            <a
              href={MASTER_IDENTITY.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#A65B32] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={MASTER_IDENTITY.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#A65B32] transition-colors"
            >
              GitHub
            </a>
            <a
              href={MASTER_IDENTITY.cvPdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#A65B32] transition-colors"
            >
              {locale === 'zh' ? '正式履歷 PDF' : 'CV PDF'}
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1 hover:text-[#A65B32] transition-colors"
            >
              <span>{locale === 'zh' ? '返回頂部' : 'Top'}</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Spring-Animated Project Case Study Lightbox */}
      <ProjectCaseModal
        project={activeProject}
        locale={locale}
        currentIndex={activeProjectIndex}
        totalCount={modalProjectList.length}
        onClose={() => setActiveProjectId(null)}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
        onPreviewIn3D={handleFocusLabZone}
      />
    </div>
  );
}
