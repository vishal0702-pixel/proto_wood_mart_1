import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BrandEmblem } from './BrandMark.jsx';

export default function SplashScreen({ onFinish }) {
  const containerRef = useRef(null);
  const doneRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const finishOnce = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onFinishRef.current?.();
  };

  useEffect(() => {
    doneRef.current = false;
    const el = containerRef.current;
    if (!el) return undefined;

    const safetyId = setTimeout(finishOnce, 4800);

    const ctx = gsap.context(() => {
      const outer = el.querySelector('.wm-logo-outer');
      const ring = el.querySelector('.wm-logo-ring');
      const logs = el.querySelectorAll('.wm-logo-log');
      const halo = el.querySelector('.wm-splash-halo');
      const dots = el.querySelectorAll('.wm-splash-dot');

      let ringLen = 522;
      try {
        if (ring && typeof ring.getTotalLength === 'function') {
          ringLen = ring.getTotalLength() || 522;
        }
      } catch {
        ringLen = 522;
      }

      gsap.set(el, { opacity: 1 });
      gsap.set(halo, { scale: 0.72, opacity: 0 });
      gsap.set(outer, { scale: 0.82, opacity: 0, svgOrigin: '100 100' });
      gsap.set(ring, { strokeDasharray: ringLen, strokeDashoffset: ringLen, opacity: 0.95 });
      gsap.set(logs, { scale: 0.55, opacity: 0, svgOrigin: '0 0' });
      gsap.set('.wm-splash-wordmark .w-wood, .wm-splash-wordmark .w-mart', { y: 14, opacity: 0 });
      gsap.set('.wm-splash-tagline span.lbl', { opacity: 0, letterSpacing: '0.38em' });
      gsap.set('.wm-splash-tagline .bar', { scaleX: 0 });
      gsap.set(dots, { opacity: 0, scale: 0.6 });
      gsap.set('.wm-splash-skip', { opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(el, {
            opacity: 0,
            duration: 0.42,
            ease: 'power2.inOut',
            onComplete: finishOnce,
          });
        },
      });

      // Keep the luxury minimalist splash unchanged — slightly smaller logo,
      // and transition directly to the Home page right after the circle completes.
      tl.to(outer, { scale: 1, opacity: 1, duration: 0.58, ease: 'expo.out' })
        .to(halo, { scale: 1, opacity: 1, duration: 0.85, ease: 'power3.out' }, '-=0.48')
        .to(
          [logs[3], logs[4], logs[5], logs[1], logs[2], logs[0]],
          {
            scale: 1,
            opacity: 1,
            duration: 0.42,
            stagger: 0.055,
            ease: 'power3.out',
          },
          '-=0.58'
        )
        .to(
          '.wm-splash-wordmark .w-wood',
          { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' },
          '-=0.35'
        )
        .to(
          '.wm-splash-wordmark .w-mart',
          { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' },
          '-=0.36'
        )
        .to('.wm-splash-tagline .bar', { scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, '-=0.25')
        .to(
          '.wm-splash-tagline span.lbl',
          { opacity: 1, letterSpacing: '0.28em', duration: 0.48, ease: 'power3.out' },
          '-=0.4'
        )
        .to(dots, { opacity: 0.85, scale: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, '-=0.25')
        .to('.wm-splash-skip', { opacity: 0.48, duration: 0.3 }, '-=0.2')
        // Draw the cream inner ring last so the splash finishes right after the circle completes
        .to(ring, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut' }, '-=0.95')
        .to({}, { duration: 0.25 });

      // Subtle luxury breath on the hairline ring
      gsap.to(halo, {
        scale: 1.06,
        opacity: 0.65,
        duration: 2.2,
        repeat: 1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.9,
      });

      // Soft sequential shimmer across the 3 minimalist dots
      gsap.to(dots, {
        opacity: 0.25,
        duration: 0.55,
        repeat: 3,
        yoyo: true,
        stagger: 0.18,
        delay: 1.75,
        ease: 'sine.inOut',
      });
    }, el);

    return () => {
      clearTimeout(safetyId);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="wm-splash" role="region" aria-label="WoodMart Splash Screen">
      <div className="wm-splash-stage">
        {/* Ultra-minimal single ambient ring dead-center behind emblem */}
        <div className="wm-splash-halo" aria-hidden="true" />
        <div className="wm-splash-emblem-wrap">
          <BrandEmblem size={112} idPrefix="splash" />
        </div>
      </div>

      <div className="wm-splash-wordmark">
        <span className="w-wood">WOOD</span>
        <span className="w-mart">MART</span>
      </div>

      <div className="wm-splash-tagline">
        <span className="bar" style={{ transformOrigin: 'right center' }} />
        <span className="lbl">Timber Marketplace</span>
        <span className="bar" style={{ transformOrigin: 'left center' }} />
      </div>

      {/* Minimal 3-dot indicator */}
      <div className="wm-splash-dots" aria-hidden="true">
        <span className="wm-splash-dot d1" />
        <span className="wm-splash-dot d2" />
        <span className="wm-splash-dot d3" />
      </div>

      <button
        type="button"
        onClick={finishOnce}
        className="wm-splash-skip"
        aria-label="Skip splash screen"
      >
        Skip
      </button>
    </div>
  );
}
