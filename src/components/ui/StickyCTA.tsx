'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CAL_URL, BOOKING_ENABLED, PRIMARY_CTA_LABEL } from '@/lib/site';

/**
 * Persistent CTA that appears after the visitor scrolls past the hero and
 * hides while the contact section is on screen so it never covers the form.
 * Mobile gets a full-width bottom bar; desktop gets a corner floating pill,
 * since a full-width bar would look out of place with that much horizontal
 * room. Both share the same scroll/visibility logic, just different layout.
 */
export default function StickyCTA() {
  const [scrolled, setScrolled] = useState(false);
  const [contactInView, setContactInView] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 600);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = document.querySelector('#contact');
    if (!el) {
      setContactInView(false);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => setContactInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [pathname]);

  function onClick() {
    if (BOOKING_ENABLED) {
      window.open(CAL_URL, '_blank', 'noopener');
      return;
    }
    if (pathname === '/') {
      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/#contact';
    }
  }

  const show = scrolled && !contactInView;

  return (
    <>
      {/* Mobile — full-width bottom bar */}
      <div
        className="md:hidden"
        style={{
          position: 'fixed',
          bottom: 14,
          left: 16,
          right: 16,
          zIndex: 90,
          transform: show ? 'translateY(0)' : 'translateY(90px)',
          opacity: show ? 1 : 0,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease',
          pointerEvents: show ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          onClick={onClick}
          style={{
            width: '100%',
            padding: '15px 24px',
            borderRadius: 999,
            border: '2px solid var(--color-text)',
            background: 'var(--color-primary-strong)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          {PRIMARY_CTA_LABEL}
        </button>
      </div>

      {/* Desktop — corner floating pill */}
      <div
        className="hidden md:block"
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 90,
          transform: show ? 'translateY(0)' : 'translateY(16px)',
          opacity: show ? 1 : 0,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease',
          pointerEvents: show ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          onClick={onClick}
          style={{
            padding: '14px 28px',
            borderRadius: 999,
            border: '2px solid var(--color-text)',
            background: 'var(--color-primary-strong)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {PRIMARY_CTA_LABEL}
        </button>
      </div>
    </>
  );
}
