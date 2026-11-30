import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Split a heading into masked words (and letters for Latin text) so they can
 * slide up. Arabic letters must stay joined, so Arabic splits by word only.
 */
function split(el: HTMLElement) {
  const text = el.textContent?.trim() ?? '';
  const byChar = document.documentElement.lang !== 'ar';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const parts: HTMLElement[] = [];
  text.split(/\s+/).forEach((word, i, all) => {
    const mask = document.createElement('span');
    mask.setAttribute('aria-hidden', 'true');
    mask.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:0.06em;margin-bottom:-0.06em';
    const inner = document.createElement('span');
    inner.style.display = 'inline-block';
    if (byChar) {
      for (const ch of word) {
        const c = document.createElement('span');
        c.style.display = 'inline-block';
        c.textContent = ch;
        inner.appendChild(c);
        parts.push(c);
      }
    } else {
      inner.textContent = word;
      parts.push(inner);
    }
    mask.appendChild(inner);
    el.appendChild(mask);
    if (i < all.length - 1) el.appendChild(document.createTextNode(' '));
  });
  return parts;
}

export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor links scroll smoothly too.
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: url.hash === '#main' ? 0 : -60 });
      history.pushState(null, '', url.hash);
    });
  });

  // Hero intro
  const heroTitles = [...document.querySelectorAll<HTMLElement>('[data-hero-title]')];
  if (heroTitles.length) {
    const chars = heroTitles.flatMap((el) => {
      el.removeAttribute('data-split');
      return split(el);
    });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('[data-wall]', { autoAlpha: 0, duration: 1.6, ease: 'power2.out' }, 0)
      .from(chars, { yPercent: 115, rotate: 6, duration: 1.3, stagger: 0.045 }, 0.15)
      .from('[data-hero-line]', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0.7);

    // Name drifts apart while scrolling past the hero
    heroTitles.forEach((el, i) =>
      gsap.to(el, {
        xPercent: (i ? 1 : -1) * 12 * (document.documentElement.dir === 'rtl' ? -1 : 1),
        autoAlpha: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      }),
    );
  }

  // Magnetic buttons
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.35);
        y((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('mouseleave', () => {
        x(0);
        y(0);
      });
    });
  }

  // Section headings
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const parts = split(el);
    gsap.from(parts, {
      yPercent: 110,
      duration: 1.1,
      stagger: 0.025,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // Fade-up reveals, batched so items in the same row stagger together
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) =>
      gsap.fromTo(
        els,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out', overwrite: true },
      ),
  });

  // Count-up stats ("150+" -> counts to 150 and keeps the suffix)
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const raw = el.dataset.count!;
    const n = parseInt(raw, 10);
    if (Number.isNaN(n)) return;
    const suffix = raw.replace(String(n), '');
    const obj = { v: 0 };
    gsap.to(obj, {
      v: n,
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = Math.round(obj.v) + suffix),
    });
  });

  // Project page media zoom-in
  const media = document.querySelector('[data-project-media]');
  if (media) {
    gsap.from(media, { clipPath: 'inset(12% 8% 12% 8%)', duration: 1.6, ease: 'expo.out', delay: 0.2 });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
}
