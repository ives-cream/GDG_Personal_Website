import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, X } from 'lucide-react';
import type { LabFocus, Locale, SelectedProject } from '../data/masterProfile';
import { PROJECT_ARTWORK } from '../data/projectArtwork';
import { HankoSeal } from './GhibliEditorialKit';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface ProjectCaseModalProps {
  project: SelectedProject | null;
  locale: Locale;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPreviewIn3D: (focus: LabFocus) => void;
}

export function ProjectCaseModal({
  project,
  locale,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onPreviewIn3D,
}: ProjectCaseModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrev();
      if (event.key === 'ArrowRight') onNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onPrev, onNext]);

  const artwork = project ? PROJECT_ARTWORK[project.id] : undefined;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C2721]/72 backdrop-blur-xs print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[22px] bg-[#FAF5EB] text-[#1F2E27] border border-[#3F5E4D]/30 shadow-[0_32px_90px_-24px_rgba(20,32,26,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#FAF5EB]/95 border-b border-[#3F5E4D]/20">
              <div className="flex items-center gap-3 text-xs font-mono text-[#5B6D64]">
                <HankoSeal text="手記" size="sm" />
                <span className="tabular-nums">
                  PLATE {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalCount).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#A65B32] font-semibold">{project.status[locale]}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={locale === 'zh' ? '關閉專案詳情' : 'Close project details'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#45584E] hover:bg-[#3F5E4D]/12 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {artwork && (
              <div className="p-4 sm:p-6 pb-0">
                <div className="relative w-full aspect-[16/9] rounded-xl bg-[#EDE4D2] overflow-hidden border border-[#3F5E4D]/20">
                  {!imgFailed ? (
                    <img
                      src={artwork.src}
                      alt={locale === 'zh' ? artwork.zhAlt : artwork.enAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#EDE4D2] text-xs font-mono text-[#54675D]">
                      {project.name}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="p-6 sm:p-9 space-y-8">
              <div className="space-y-3">
                <h2
                  id="case-study-title"
                  className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-balance text-[#1F2E27]"
                >
                  {project.name}
                </h2>
                <p className="text-sm sm:text-base text-[#45584E] font-medium">
                  {locale === 'zh' ? project.zhSubtitle : project.enSubtitle}
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#4F6258] pt-2">
                  {project.summary[locale]}
                </p>
              </div>

              <div className="py-5 border-y border-[#3F5E4D]/20 space-y-2">
                <div className="text-xs font-mono text-[#6E6557]">
                  {locale === 'zh' ? '核心技術與方法' : 'TECHNOLOGIES & METHODS'}
                </div>
                <p className="text-xs sm:text-sm font-mono text-[#2B6252] leading-relaxed">
                  {project.technologies.join(' · ')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h3 className="font-serif text-lg font-semibold text-[#1F2E27]">
                    {locale === 'zh' ? '研究動機與問題意識' : 'Motivation & Research Question'}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4F6258]">
                    {project.motivation[locale]}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-lg font-semibold text-[#1F2E27]">
                    {locale === 'zh' ? '系統架構與方法實作' : 'System Architecture & Approach'}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4F6258]">
                    {project.architecture[locale]}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-serif text-lg font-semibold text-[#1F2E27]">
                  {locale === 'zh' ? '完成成果與產出' : 'Completed Outputs & Deliverables'}
                </h3>
                <ul className="space-y-2 text-sm text-[#32453B]">
                  {project.deliverables.map((item, idx) => (
                    <li key={item.en} className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#A65B32] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{item[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-[#3F5E4D]/20 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onPreviewIn3D(project.labFocus);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#345C4B] text-[#FAF5EB] hover:bg-[#274739] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {locale === 'zh' ? '聚焦至 3D 工坊對應區域' : 'Focus Zone in 3D Atelier'}
                    </span>
                  </button>

                  {project.referenceLink && (
                    <a
                      href={project.referenceLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2B6252] hover:text-[#B8462B] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{project.referenceLink.label[locale]}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  {project.secondaryReferenceLink && (
                    <a
                      href={project.secondaryReferenceLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2B6252] hover:text-[#B8462B] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{project.secondaryReferenceLink.label[locale]}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={onPrev}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#3F5E4D]/25 text-[#1F2E27] hover:bg-[#EDE4D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{locale === 'zh' ? '上一件' : 'Prev'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#3F5E4D]/25 text-[#1F2E27] hover:bg-[#EDE4D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{locale === 'zh' ? '下一件' : 'Next'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
