import { type PointerEvent, type ReactNode, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScrollProgressHairline() {
  const { scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#4D9E7A] via-[#E5B869] to-[#4FD1C5]"
    />
  );
}

interface MaskedLineRevealProps {
  children: ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

export function MaskedLineReveal({
  children,
  delay = 0,
  immediate = false,
  className = '',
}: MaskedLineRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        {...(immediate
          ? { animate: { y: '0%', opacity: 1 } }
          : {
              whileInView: { y: '0%', opacity: 1 },
              viewport: { once: true, amount: 0.25 },
            })}
        transition={{
          duration: 0.72,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ChapterRevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function ChapterReveal({
  children,
  delay = 0,
  y = 24,
  className = '',
}: ChapterRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.65,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxMediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function ParallaxMediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
}: ParallaxMediaFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1.06, 1.1]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#050814] ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={prefersReduced ? undefined : { y, scale }}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
      {fallbackTitle && (
        <span className="sr-only">{fallbackTitle}</span>
      )}
    </div>
  );
}

interface PointerSpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function PointerSpotlightSurface({
  children,
  className = '',
  onClick,
}: PointerSpotlightSurfaceProps) {
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--spot-x', `${x}px`);
    e.currentTarget.style.setProperty('--spot-y', `${y}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`spotlight-surface ${className}`}
    >
      {children}
    </div>
  );
}

interface MagneticActionProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticWrap({
  children,
  className = '',
  strength = 0.2,
}: MagneticActionProps) {
  const prefersReduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  if (prefersReduced) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-6, Math.min(6, offsetX * strength)));
    rawY.set(Math.max(-5, Math.min(5, offsetY * strength)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
