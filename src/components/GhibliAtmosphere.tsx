import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { Locale } from '../data/masterProfile';
import { ChapterReveal } from './MotionPrimitives';

const SUNLIT_MOTES = [
  { left: '8%', top: '22%', size: 5, delay: '0s', duration: '11s' },
  { left: '21%', top: '68%', size: 4, delay: '2.4s', duration: '13s' },
  { left: '38%', top: '16%', size: 6, delay: '1.2s', duration: '10.5s' },
  { left: '54%', top: '76%', size: 4, delay: '4.1s', duration: '12.5s' },
  { left: '72%', top: '28%', size: 5, delay: '0.8s', duration: '11.5s' },
  { left: '86%', top: '62%', size: 6, delay: '3.2s', duration: '14s' },
  { left: '93%', top: '20%', size: 4, delay: '5.0s', duration: '10s' },
];

interface SunlitMotesOverlayProps {
  tone?: 'warm' | 'twilight';
}

export function SunlitMotesOverlay({ tone = 'twilight' }: SunlitMotesOverlayProps) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {SUNLIT_MOTES.map((mote, index) => (
        <span
          key={index}
          className="animate-ghibli-mote absolute rounded-full"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
            background:
              tone === 'warm'
                ? 'radial-gradient(circle, rgba(244, 198, 108, 0.9) 0%, rgba(244, 198, 108, 0) 72%)'
                : 'radial-gradient(circle, rgba(248, 224, 152, 0.95) 0%, rgba(114, 214, 198, 0.35) 55%, rgba(248, 224, 152, 0) 78%)',
          }}
        />
      ))}
    </div>
  );
}

interface BotanicalDividerProps {
  variant?: 'paper' | 'midnight';
  label?: string;
}

export function BotanicalDivider({ variant = 'paper', label }: BotanicalDividerProps) {
  const isPaper = variant === 'paper';
  const stroke = isPaper ? '#3C6E5A' : '#E5B869';
  const leafFill = isPaper ? 'rgba(60, 110, 90, 0.14)' : 'rgba(229, 184, 105, 0.16)';

  return (
    <div
      aria-hidden={!label}
      className="flex items-center justify-center gap-4 py-2 select-none"
    >
      <div
        className={`h-px flex-1 ${
          isPaper
            ? 'bg-gradient-to-r from-transparent via-[#3C6E5A]/30 to-[#3C6E5A]/45'
            : 'bg-gradient-to-r from-transparent via-[#E5B869]/25 to-[#E5B869]/45'
        }`}
      />
      <div className="flex items-center gap-2.5">
        <svg
          width="34"
          height="16"
          viewBox="0 0 34 16"
          fill="none"
          aria-hidden="true"
          className="animate-ghibli-sway shrink-0"
        >
          <path
            d="M2 13C9 12.2 15.5 9.2 21.5 4.2"
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M11 10.5C10.5 6.8 13.8 4.4 17.5 4.8C16.8 8.3 14.3 10.4 11 10.5Z"
            fill={leafFill}
            stroke={stroke}
            strokeWidth="1.1"
          />
          <path
            d="M18.2 6.8C20.5 3.6 24.4 2.8 27.8 4.4C25.5 7.4 21.8 8.1 18.2 6.8Z"
            fill={leafFill}
            stroke={stroke}
            strokeWidth="1.1"
          />
          <circle cx="30.5" cy="8.2" r="1.4" fill={stroke} opacity="0.7" />
        </svg>
        {label && (
          <span
            className={`text-[11px] font-serif italic tracking-wide ${
              isPaper ? 'text-[#3C6E5A]' : 'text-[#E5B869]/90'
            }`}
          >
            {label}
          </span>
        )}
      </div>
      <div
        className={`h-px flex-1 ${
          isPaper
            ? 'bg-gradient-to-l from-transparent via-[#3C6E5A]/30 to-[#3C6E5A]/45'
            : 'bg-gradient-to-l from-transparent via-[#E5B869]/25 to-[#E5B869]/45'
        }`}
      />
    </div>
  );
}

interface GhibliScenicInterludeProps {
  src: string;
  alt: string;
  locale: Locale;
  eyebrow: { zh: string; en: string };
  quote: { zh: string; en: string };
  caption: { zh: string; en: string };
}

export function GhibliScenicInterlude({
  src,
  alt,
  locale,
  eyebrow,
  quote,
  caption,
}: GhibliScenicInterludeProps) {
  const ref = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.07, 1.12]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-y border-[#3C6E5A]/25 bg-[#0B1726] print:hidden"
    >
      <div className="relative h-[320px] sm:h-[400px] lg:h-[440px] flex items-end">
        <motion.img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          style={prefersReduced ? undefined : { y, scale }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
        />
        {/* Measured painterly twilight scrim ensuring >= 4.5:1 text contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07111E]/92 via-[#0B1B2A]/42 to-[#0A1826]/18"
        />
        <SunlitMotesOverlay tone="twilight" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 sm:px-8 pb-10 sm:pb-12">
          <ChapterReveal className="max-w-2xl space-y-3">
            <p className="text-xs font-mono tracking-[0.16em] text-[#F3D08A]">
              {eyebrow[locale]}
            </p>
            <blockquote className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight leading-[1.18] text-[#FAF6EE] text-balance">
              “{quote[locale]}”
            </blockquote>
            <p className="text-xs sm:text-sm text-[#D6E3DC] leading-relaxed">
              {caption[locale]}
            </p>
          </ChapterReveal>
        </div>
      </div>
    </section>
  );
}
