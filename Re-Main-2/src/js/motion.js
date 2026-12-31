import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
let lenisInstance = null;
let tickerCallback = null;

export function isReducedMotion() {
  return reducedMotionMq.matches;
}

export function pauseScroll() {
  lenisInstance?.stop();
}

export function resumeScroll() {
  lenisInstance?.start();
}

export function refreshScroll() {
  ScrollTrigger.refresh();
}

export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;

  if (lenisInstance && !isReducedMotion()) {
    lenisInstance.scrollTo(el, { offset: -64, duration: 1.0 });
  } else {
    el.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }
}

export function initMotion() {
  const reveals = gsap.utils.toArray('[data-reveal]');

  if (isReducedMotion()) {
    for (const el of reveals) {
      el.classList.add('is-visible');
      gsap.set(el, { clearProps: 'opacity,transform' });
    }
    return;
  }

  /* Lenis smooth scroll synced cleanly with GSAP ticker */
  lenisInstance = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.2
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  tickerCallback = (time) => {
    lenisInstance?.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  /* Subtle hero supporting motion (H1 always stays at opacity: 1 for instant LCP) */
  const heroRule = document.querySelector('[data-hero-rule]');
  const heroBottom = document.querySelector('[data-hero-fade]');

  if (heroRule) {
    gsap.from(heroRule, {
      opacity: 0,
      y: 8,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'opacity,transform'
    });
  }

  if (heroBottom) {
    gsap.from(heroBottom, {
      opacity: 0,
      y: 14,
      duration: 0.72,
      delay: 0.08,
      ease: 'power3.out',
      clearProps: 'opacity,transform'
    });
  }

  /* Progressive reveal animations triggered smoothly once per element */
  for (const el of reveals) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      el.classList.add('is-visible');
      gsap.set(el, { opacity: 1, y: 0 });
      continue;
    }

    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        el.classList.add('is-visible');
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform'
        });
      }
    });
  }

  /* Restrained vertical parallax scrub inside overflow-hidden 16:9 image frames */
  const parallaxImgs = gsap.utils.toArray('[data-parallax-img]');
  for (const img of parallaxImgs) {
    const triggerEl = img.closest('.work-frame') || img;
    gsap.fromTo(
      img,
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45
        }
      }
    );
  }

  /* Safety fallback on resize or reduced-motion toggle */
  reducedMotionMq.addEventListener('change', (event) => {
    if (!event.matches) return;
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    lenisInstance?.destroy();
    lenisInstance = null;
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    for (const el of reveals) {
      el.classList.add('is-visible');
      gsap.set(el, { clearProps: 'opacity,transform' });
    }
    for (const img of parallaxImgs) {
      gsap.set(img, { clearProps: 'transform' });
    }
  });
}
