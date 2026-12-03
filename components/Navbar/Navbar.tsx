'use client';

/**
 * NAVBAR — Architectural Header & Editorial Navigation System
 * ---------------------------------------------------------------------------
 * Designed with the typographic restraint and tactile precision of Linear,
 * Stripe, Apple, and Vercel:
 *  - Balanced 72px header aligned to the 1200px structural container
 *  - A wordmark on every route: SlideIn Venture, or HyperSo inside the product section
 *  - Switzer 500 link typography (14.5px, -0.012em tracking) with a shared
 *    gliding hover capsule and a 1.5px brand-orange active baseline bar
 *  - Warm ivory paper sticky transition past 20px scroll (zero heavy blur)
 *  - Recomposed editorial mobile sheet with indexed rows and 68px targets
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoWordmark } from '@/components/Brand/Logo';
import { TextSlot } from '@/components/Hero/Skeleton';
import { NAV_SLOTS } from '@/content/home';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FOCUS_RING =
  'outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--scaffold-bg)] focus-visible:ring-[color-mix(in_oklch,var(--color-brand)_60%,transparent)]';

function LaunchArrowIcon({ size = 13, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.25 10.75 L10.75 3.25 M10.75 3.25 H5.25 M10.75 3.25 V8.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuGlyph({ open }: { open: boolean }) {
  return (
    <span className="relative block h-[10px] w-[16px]" aria-hidden="true">
      <span
        className="absolute left-0 top-0 block h-[1.5px] w-full rounded-full bg-[var(--scaffold-ink)] transition-transform duration-200 ease-out"
        style={{ transform: open ? 'translateY(4.25px) rotate(45deg)' : 'none' }}
      />
      <span
        className="absolute bottom-0 left-0 block h-[1.5px] w-full rounded-full bg-[var(--scaffold-ink)] transition-transform duration-200 ease-out"
        style={{ transform: open ? 'translateY(-4.25px) rotate(-45deg)' : 'none' }}
      />
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const inProduct = pathname === '/hyperso' || pathname.startsWith('/hyperso/');
  const links: ReadonlyArray<{ label: string; href: string }> = inProduct ? NAV_SLOTS.productLinks : NAV_SLOTS.links;
  /* "/hyperso" is the section root, so it is current only on itself. */
  const isCurrent = (href: string) => pathname === href || (href !== '/' && href !== '/hyperso' && pathname.startsWith(`${href}/`));

  /* Keyboard: Escape closes the mobile sheet. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /* Freeze page scroll while mobile sheet is open. */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  /* Scroll surface state: transitions cleanly past 20px. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.nav
        aria-label="Primary"
        data-testid="navbar"
        data-scrolled={scrolled ? 'true' : 'false'}
        className="sn-nav"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <div className="sn-nav__inner">
          {/* Left — SlideIn Wordmark Lockup */}
          <Link
            href={inProduct ? '/hyperso' : '/'}
            className={`sn-brand group ${FOCUS_RING}`}
            onClick={() => setOpen(false)}
          >
            <LogoWordmark size="24px" name={inProduct ? 'HyperSo' : 'SlideIn Venture'} />
          </Link>

          {/* Right — Desktop Navigation Track + Utility & CTA Cluster */}
          <div className="sn-cluster">
            <div
              className="sn-track"
              onMouseLeave={() => setHoveredHref(null)}
            >
              {links.map((link) => {
                const isActive = isCurrent(link.href);
                const isHovered = hoveredHref === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onMouseEnter={() => setHoveredHref(link.href)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className={`sn-link ${FOCUS_RING}`}
                  >
                    {isHovered && (
                      <motion.span
                        layoutId="nav-hover-pill"
                        aria-hidden="true"
                        className="sn-link__hover-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                          mass: 0.6,
                        }}
                      />
                    )}
                    <span className="sn-link__label">
                      <TextSlot text={link.label} barWidth="3.4em" />
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-bar"
                        aria-hidden="true"
                        className="sn-link__active-bar"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 34,
                        }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className={`sn-mobile-trigger ${FOCUS_RING}`}
          >
            <MenuGlyph open={open} />
          </button>
        </div>
      </motion.nav>

      {/* ── Editorial Mobile Navigation Sheet ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="sn-sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <div className="sn-sheet__header">
              <Link
                href={inProduct ? '/hyperso' : '/'}
                className={`sn-brand ${FOCUS_RING}`}
                onClick={() => setOpen(false)}
              >
                <LogoWordmark size="22px" name={inProduct ? 'HyperSo' : 'SlideIn Venture'} />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className={`sn-mobile-trigger ${FOCUS_RING}`}
              >
                <MenuGlyph open={true} />
              </button>
            </div>

            <div className="sn-sheet__list">
              {links.map((link, i) => {
                const isActive = isCurrent(link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.04 * i }}
                  >
                    <Link
                      href={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={`sn-sheet__row ${FOCUS_RING}`}
                    >
                      <span className="sn-sheet__row-left">
                        <span className="sn-sheet__index">0{i + 1}</span>
                        <span>
                          <TextSlot text={link.label} barWidth="4em" />
                        </span>
                      </span>
                      <LaunchArrowIcon size={15} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
