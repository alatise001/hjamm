'use client';

// Shared editorial motion primitives for public-facing pages (Motion + GSAP ScrollTrigger).
// Wraps MotionConfig reducedMotion="user" and guards GSAP ScrollTrigger with matchMedia.

import { useEffect, useRef } from 'react';
import { MotionConfig, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];
export const EDITORIAL_VIEWPORT = { once: true, amount: 0.12 };

let gsapRegistered = false;

export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function HeroStagger({ children, className, delay = 0.05 }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.11,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroStaggerItem({ children, className, y = 18 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.75, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 20,
  duration = 0.7,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={EDITORIAL_VIEWPORT}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialMaskReveal({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.03, clipPath: 'inset(0 0 8% 0)' }}
      whileInView={{ opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)' }}
      viewport={EDITORIAL_VIEWPORT}
      transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function QuoteReveal({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={EDITORIAL_VIEWPORT}
      transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialDivider({ className, origin = 'center' }) {
  const originClass =
    origin === 'left'
      ? 'origin-left'
      : origin === 'right'
        ? 'origin-right'
        : 'origin-center';

  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={EDITORIAL_VIEWPORT}
      transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
      className={`${originClass} ${className || ''}`.trim()}
    />
  );
}

export function StaggerGrid({
  children,
  className,
  stagger = 0.08,
  delay = 0.04,
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={EDITORIAL_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, y = 18 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.65, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({ children, className, y = -4 }) {
  return (
    <motion.div
      whileHover={{ y }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxLayer({ children, className, speed = 22 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!gsapRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      gsapRegistered = true;
    }

    const el = containerRef.current;
    if (!el) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { y: -speed },
        {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [speed]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
