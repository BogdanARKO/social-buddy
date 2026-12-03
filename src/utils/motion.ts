import { animate, stagger } from 'animejs';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Smooth, fast (< 220ms) page transition using anime.js */
export function animatePageEntrance(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  try {
    animate(container, {
      opacity: [0, 1],
      translateY: [6, 0],
      duration: 185,
      ease: 'outExpo',
    });

    const cards = container.querySelectorAll('.card');
    if (cards.length > 0 && cards.length <= 12) {
      animate(cards, {
        opacity: [0, 1],
        translateY: [5, 0],
        duration: 190,
        delay: stagger(20, { start: 15 }),
        ease: 'outExpo',
      });
    }
  } catch {
    // Graceful fallback if target is detached
  }
}

/** Crisp modal entrance animation (< 200ms) using anime.js */
export function animateModalEntrance(panel: HTMLElement | null): void {
  if (!panel || prefersReducedMotion()) return;
  try {
    animate(panel, {
      opacity: [0, 1],
      scale: [0.97, 1],
      translateY: [6, 0],
      duration: 180,
      ease: 'outExpo',
    });
  } catch {
    // ignore
  }
}
