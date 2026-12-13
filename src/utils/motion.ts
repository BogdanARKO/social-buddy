import { animate, stagger } from 'animejs';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Layered page transition using anime.js */
export function animatePageEntrance(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  try {
    animate(container, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 305,
      ease: 'outExpo',
    });

    const cards = container.querySelectorAll('.card');
    if (cards.length > 0 && cards.length <= 12) {
      animate(cards, {
        opacity: [0, 1],
        translateY: [12, 0],
        scale: [0.985, 1],
        duration: 370,
        delay: stagger(29, { start: 32 }),
        ease: 'outExpo',
      });
    }
  } catch {
    // Graceful fallback if target is detached
  }
}

/** Crisp modal entrance animation using anime.js */
export function animateModalEntrance(panel: HTMLElement | null): void {
  if (!panel || prefersReducedMotion()) return;
  try {
    animate(panel, {
      opacity: [0, 1],
      scale: [0.97, 1],
      translateY: [10, 0],
      duration: 285,
      ease: 'outExpo',
    });
  } catch {
    // ignore
  }
}
