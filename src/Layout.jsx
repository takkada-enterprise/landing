import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Link from './components/SiteLink.jsx';
import { Head } from 'vite-react-ssg';
import { ArrowRight, ChevronDown, Download, Menu, PhoneCall, Plug, Smartphone, X } from 'lucide-react';
import CTAButton from './components/CTAButton';
import WhatsAppCTA from './components/WhatsAppCTA';
import DemoTryCTA from './components/DemoTryCTA';
import PhoneModal from './components/PhoneModal';
import { PhoneModalProvider, usePhoneModal } from './context/PhoneModalContext';
import { navLinks, footerColumns, contactInfo, appLinks, demoEntryLive } from './data/siteContent';
import { pageWhatsAppMessage } from './lib/whatsapp';
import { FEATURE_CATEGORIES } from './components/FeaturesCatalog';
import { organizationSchema, webSiteSchema } from './data/schema';

const MOBILE_MENU_ID = 'mobile-menu';
const FEATURES_PANEL_ID = 'nav-features-panel';

// Hover has to be forgiving in both directions. Opening on the first pixel of
// contact makes the panel flash at anyone sweeping the pointer across the nav
// on their way to Book a call; closing on the first pixel of exit makes the
// diagonal from "Features" down to the panel impossible to walk.
const OPEN_INTENT_MS = 130;
const CLOSE_DELAY_MS = 240;

// The navbar features dropdown uses the same 8 simplified categories as the
// FeaturesCatalog on the homepage. Replaces the old 10-group journey-based
// menu with a cleaner, more scannable structure.
const FEATURE_MENU = FEATURE_CATEGORIES.map((cat) => ({
  id: cat.id,
  title: cat.title,
  items: cat.links.map((link) => ({ label: link.label, path: link.href })),
}));

function hashTargetFrom(href) {
  if (!href || !href.startsWith('#')) return null;
  return href;
}

// A whole page sliding past is the largest motion the site makes, and it is the
// one thing prefers-reduced-motion is most often set to stop. matchMedia is
// guarded twice over: the SSG render has no window at all, and jsdom has a
// window without matchMedia unless a test stubs one in.
function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useScrollToHash() {
  const location = useLocation();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (location.hash) {
      const id = location.hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
}

function NavHashLink({ href, children, onClick, className }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hash = hashTargetFrom(href);

  if (!hash) {
    return (
      <Link to={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) onClick();
    if (location.pathname === '/') {
      const el = document.getElementById(hash.slice(1));
      // The same jump as useScrollToHash, reached by clicking a nav anchor
      // while already on the homepage, so it answers the same preference.
      if (el)
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      window.history.replaceState(null, '', `/${hash}`);
    } else {
      navigate(`/${hash}`);
    }
  };
  return (
    <a href={`/${hash}`} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}

// "Features" stays an ordinary link to the hub and a sibling chevron owns the
// panel. Merging them into one button would have taken the hub's link out of
// the top menu on every page, which is the crawlable parent the hub exists to
// be, and would have left touch users with no way to reach the hub itself.
//
// The panel is always in the DOM. Closed, `inert` plus the CSS visibility step
// keep its links out of the tab order and the accessibility tree, but a
// crawler reads the HTML regardless — so every page of the site now carries
// the lead-feature links, which is part of what pays for the footer's
// long tail being curated down.
//
// Deliberately NOT opening on focus of the chevron: Escape closes the panel and
// returns focus here, which would immediately reopen it. Enter or Space opens,
// the same contract FAQItem.jsx keeps.
function NavFeaturesDisclosure({ label, href, open, setOpen }) {
  const wrapRef = useRef(null);
  const toggleRef = useRef(null);
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const schedule = (next, delay) => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(next), delay);
  };

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      clearTimer();
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointerDown = (e) => {
      if (wrapRef.current?.contains(e.target)) return;
      clearTimer();
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, setOpen]);

  return (
    <div
      ref={wrapRef}
      className={`nav-features${open ? ' open' : ''}`}
      onMouseEnter={() => schedule(true, OPEN_INTENT_MS)}
      onMouseLeave={() => schedule(false, CLOSE_DELAY_MS)}
    >
      <Link to={href} className="nav-features-link">{label}</Link>
      <button
        type="button"
        ref={toggleRef}
        className="nav-features-toggle"
        aria-expanded={open}
        aria-controls={FEATURES_PANEL_ID}
        aria-label={`${label} menu`}
        onClick={() => {
          clearTimer();
          setOpen(!open);
        }}
      >
        <ChevronDown size={15} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <div id={FEATURES_PANEL_ID} className="nav-features-panel" inert={!open}>
        <div className="nav-features-list">
          {FEATURE_MENU.map((group) => (
            <div key={group.id} className="nav-features-group">
              <h3>{group.title}</h3>
              {group.items.map((feature) => (
                <Link key={feature.path} to={feature.path}>{feature.label}</Link>
              ))}
            </div>
          ))}
        </div>
        <Link to={href} className="nav-features-all">
          All features <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

function MobileNavFeaturesDisclosure({ label, href, onNavigate }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`nav-features mobile-nav-features${open ? ' open' : ''}`}>
      <div className="mobile-nav-features-header">
        <Link to={href} className="nav-features-link" onClick={onNavigate}>
          {label}
        </Link>
        <button
          type="button"
          className="nav-features-toggle"
          aria-expanded={open}
          aria-label={`${label} menu`}
          onClick={() => setOpen((prev) => !prev)}
        >
          <ChevronDown
            size={18}
            strokeWidth={2.4}
            aria-hidden="true"
            style={{
              transform: open ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease',
            }}
          />
        </button>
      </div>
      {open && (
        <div className="mobile-nav-features-panel">
          <div className="nav-features-list">
            {FEATURE_MENU.map((group) => (
              <div key={group.id} className="nav-features-group">
                <h3>{group.title}</h3>
                {group.items.map((feature) => (
                  <Link key={feature.path} to={feature.path} onClick={onNavigate}>
                    {feature.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <Link to={href} className="nav-features-all" onClick={onNavigate}>
            All features <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}

function SiteHeader({ menuOpen, setMenuOpen, scrolled, menuButtonRef, featuresOpen, setFeaturesOpen }) {
  const { setOpen } = usePhoneModal();
  const location = useLocation();
  const isAutoRecon = location.pathname === '/auto-reconciliation-tally' || location.pathname === '/reconciliation';

  if (isAutoRecon) {
    return (
      <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner" style={{ justifyContent: 'space-between' }}>
          <Link to="/" className="nav-logo">
            <img
              src="/assets/screenshots/takkada-logo.webp"
              alt="Takkada"
              className="nav-logo-img"
              width="107"
              height="38"
            />
          </Link>
          <div className="nav-actions">
            <WhatsAppCTA context="icp-auto-reconciliation">
              Chat on WhatsApp
            </WhatsAppCTA>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`site-nav ${scrolled ? 'scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
          {/* 360x128 WebP, not the 1172px PNG: this renders at 107x38 and sits
              on every page, where the PNG cost 133KB of the throttled mobile
              pipe the hero image needs. width/height reserve the box. */}
          <img
            src="/assets/screenshots/takkada-logo.webp"
            alt="Takkada"
            className="nav-logo-img"
            width="107"
            height="38"
          />
        </Link>
        <nav className="nav-links desktop-only">
          {navLinks.map((l) =>
            l.disclosure === 'features' ? (
              <NavFeaturesDisclosure
                key={l.label}
                label={l.label}
                href={l.href}
                open={featuresOpen}
                setOpen={setFeaturesOpen}
              />
            ) : (
              <NavHashLink key={l.label} href={l.href}>{l.label}</NavHashLink>
            )
          )}
        </nav>
        {/* Still two pills. The demo takes the slot the calendar held, because
            the calendar and the live demo read as the same offer when they sit
            side by side and only one of them converts without spending the
            founder's morning. "Book a call" keeps the hero, the pricing
            section, the footer and the mobile menu.

            The branch is on the flag here rather than on DemoTryCTA's own
            fallback: that fallback is a WhatsApp button, and dropping it beside
            the header's WhatsApp button would put two identical green pills on
            every page of the site the moment anyone flipped demoEntryLive
            back. */}
        <div className="nav-actions desktop-only">
          {/* A plug, not a download arrow. The arrow was a call to action, which
              is what made this read as a third pill beside the two real ones. A
              plug says "this joins two things", which is what the connector is
              and all the mark is here to mention. No border, no fill, nav-link
              type: a first-time visitor's eye skips it, and the customer who
              came back to reinstall finds it without scrolling to the footer.
              The href and the installer are untouched, and the destination is
              named in full where a screen reader will read it. */}
          <a
            href={appLinks.tallyConnector}
            className="nav-connector-link"
            download
            aria-label="Download the Tally Connector for Windows"
            title="Download the Tally Connector for Windows"
          >
            <Plug size={15} aria-hidden="true" /> Tally Connector
          </a>
          {demoEntryLive ? (
            <DemoTryCTA context="header" variant="secondary" />
          ) : (
            <CTAButton variant="secondary" type="button" onClick={() => setOpen(true)}>Book a call</CTAButton>
          )}
          <WhatsAppCTA context="header" message={pageWhatsAppMessage(location.pathname)} />
        </div>
        <button
          type="button"
          className="mobile-menu-btn"
          ref={menuButtonRef}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls={MOBILE_MENU_ID}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}

// The overlay is `position: fixed; inset: 0` at every width and is never
// unmounted, so without `inert` its links sat in the tab order of every page
// on the site, desktop included, where the menu cannot even be opened. `inert`
// takes them out of the tab order and the accessibility tree; the CSS
// visibility step does the same for the paint. Dialog semantics follow
// PhoneModal.jsx: labelled, modal, Escape closes, focus moves in on open and
// returns to the toggle on close.
function MobileMenu({ menuOpen, setMenuOpen, menuButtonRef }) {
  const { setOpen } = usePhoneModal();
  const location = useLocation();
  const overlayRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (menuOpen) {
      overlayRef.current?.querySelector('a, button')?.focus();
    } else if (wasOpen.current) {
      // Only on a real close. Without the wasOpen guard every mount would
      // steal focus to the hamburger before the visitor had touched anything.
      menuButtonRef?.current?.focus();
    }
    wasOpen.current = menuOpen;
  }, [menuOpen, menuButtonRef]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <div
      id={MOBILE_MENU_ID}
      ref={overlayRef}
      className={`mobile-overlay ${menuOpen ? 'open' : ''}`}
      role={menuOpen ? 'dialog' : undefined}
      aria-modal={menuOpen ? 'true' : undefined}
      aria-label={menuOpen ? 'Menu' : undefined}
      inert={!menuOpen}
    >
      <nav className="mobile-nav-links">
        {navLinks.map((l) =>
          l.disclosure === 'features' ? (
            <MobileNavFeaturesDisclosure
              key={l.label}
              label={l.label}
              href={l.href}
              onNavigate={() => setMenuOpen(false)}
            />
          ) : (
            <NavHashLink key={l.label} href={l.href} onClick={() => setMenuOpen(false)}>
              {l.label}
            </NavHashLink>
          )
        )}
        <a
          href={appLinks.tallyConnector}
          className="mobile-connector-link"
          download
          onClick={() => setMenuOpen(false)}
        >
          <Download size={18} /> Tally Connector
        </a>
        {/* The phone is the surface the OTP handoff was built for, so the demo
            goes first. Guarded by the flag for the same reason as the header:
            DemoTryCTA's fallback is a WhatsApp button and the menu already has
            one. Three actions, three chromes, an icon each, and "demo" appears
            once: the two white pills read as "same thing" to Ronak on
            2026-09-20, and they were not. */}
        {demoEntryLive && (
          <DemoTryCTA
            context="mobile-menu"
            variant="secondary"
            fullWidth
            onClick={() => setMenuOpen(false)}
          >
            <Smartphone size={18} aria-hidden="true" /> Try demo
          </DemoTryCTA>
        )}
        <WhatsAppCTA
          context="header"
          message={pageWhatsAppMessage(location.pathname)}
          fullWidth
          onClick={() => setMenuOpen(false)}
        />
        <CTAButton
          variant="outline"
          type="button"
          fullWidth
          onClick={() => { setMenuOpen(false); setOpen(true); }}
        >
          <PhoneCall size={18} aria-hidden="true" /> Book a call
        </CTAButton>
      </nav>
    </div>
  );
}

function SiteFooter() {
  const location = useLocation();
  const isAutoRecon = location.pathname === '/auto-reconciliation-tally' || location.pathname === '/reconciliation';

  if (isAutoRecon) {
    return (
      <footer className="footer footer-minimal" style={{ borderTop: '1px solid var(--color-border)', padding: '32px 0', background: 'var(--color-surface)' }}>
        <div className="container">
          <div className="footer-minimal-inner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Link to="/" className="footer-logo">
                <img
                  src="/assets/screenshots/takkada-logo.webp"
                  alt="Takkada"
                  width="96"
                  height="34"
                  loading="lazy"
                />
              </Link>
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }} className="tabular-nums">&copy; {new Date().getFullYear()} {contactInfo.company}. All rights reserved.</span>
            </div>
            <div style={{ display: 'flex', gap: '24px', fontSize: '13px', fontWeight: 500 }}>
              <Link to="/privacy-policy" style={{ color: 'var(--color-text-secondary)' }}>Privacy Policy</Link>
              <Link to="/terms-and-conditions" style={{ color: 'var(--color-text-secondary)' }}>Terms &amp; Conditions</Link>
              <Link to="/refund-policy" style={{ color: 'var(--color-text-secondary)' }}>Refund Policy</Link>
              <Link to="/contact-us" style={{ color: 'var(--color-text-secondary)' }}>Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <img
                src="/assets/screenshots/takkada-logo.webp"
                alt="Takkada"
                className="footer-logo-img"
                width="118"
                height="42"
                loading="lazy"
              />
            </Link>
            <p className="footer-tagline">Your Tally, in your pocket.</p>
            <p className="footer-company">{contactInfo.company}</p>
            <p className="footer-contact tabular-nums">{contactInfo.phone}</p>
            <p className="footer-contact">{contactInfo.email}</p>
            <div className="footer-badges" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                className="dpiit-badge-card"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: '#ffffff',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  width: 'fit-content',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
                }}
              >
                <img
                  src="/assets/badges/dpiit-startup-india.png"
                  alt="DPIIT Recognized Startup India"
                  style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
                  loading="lazy"
                  width="97"
                  height="36"
                />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', lineHeight: '1.25' }}>
                  DPIIT Recognized<br /><span style={{ color: '#ea580c', fontWeight: 700 }}>Startup India</span> Company
                </span>
              </div>
              <div className="directory-badges-card" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
               
                <a
                  href="https://www.indietools.app/products/takkada"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block' }}
                >
                  <img
                    src="https://www.indietools.app/badges/listed-on-indietools-light.png"
                    alt="Listed on IndieTools"
                    style={{ height: '36px', width: 'auto' }}
                    loading="lazy"
                  />
                </a>
              </div>
              <div className="footer-store-badges">
                <a
                  href="https://apps.apple.com/in/app/takkada-gst-billing-invoice/id6755435132"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-store-badge"
                  aria-label="Available on the App Store"
                >
                  <svg
                    viewBox="0 0 152 44"
                    width="136"
                    height="40"
                    role="img"
                    aria-label="Available on the App Store"
                  >
                    <rect x="0.75" y="0.75" width="150.5" height="42.5" rx="7.25" fill="#000000" stroke="#A6A6A6" strokeWidth="1.5" />
                    <path
                      d="M27.6 22.8c0-3.3 2.7-4.9 2.8-5-1.5-2.2-3.9-2.5-4.7-2.6-2-.2-3.9 1.2-4.9 1.2s-2.6-1.2-4.2-1.1c-2.2 0-4.2 1.3-5.3 3.2-2.3 3.9-.6 9.8 1.6 13 1.1 1.6 2.4 3.3 4.1 3.2 1.6-.1 2.3-1.1 4.3-1.1 2 0 2.6 1.1 4.3 1 1.8 0 2.9-1.6 4-3.2 1.3-1.8 1.8-3.6 1.8-3.7-.1 0-3.8-1.4-3.8-4.9zm-3.2-9.2c.9-1.1 1.5-2.6 1.3-4.1-1.3.1-2.9.9-3.8 2-.8.9-1.5 2.5-1.3 4 1.5.1 3-.7 3.8-1.9z"
                      fill="#FFFFFF"
                    />
                    <text x="41" y="16" fill="#FFFFFF" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="500" letterSpacing="0.2">
                      Available on the
                    </text>
                    <text x="40.5" y="31.5" fill="#FFFFFF" fontFamily="var(--font-sans)" fontSize="17" fontWeight="600" letterSpacing="-0.3">
                      App Store
                    </text>
                  </svg>
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.paysaathi.takkadaapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-store-badge"
                  aria-label="Get it on Google Play"
                >
                  <svg
                    viewBox="0 0 152 44"
                    width="136"
                    height="40"
                    role="img"
                    aria-label="Get it on Google Play"
                  >
                    <rect x="0.75" y="0.75" width="150.5" height="42.5" rx="7.25" fill="#000000" stroke="#A6A6A6" strokeWidth="1.5" />
                    <g transform="translate(12, 9)">
                      <path d="M1.1 0.5C0.8 0.8 0.6 1.3 0.6 2v22c0 .7.2 1.2.5 1.5l.1.1 12.3-12.3v-.3L1.2.4l-.1.1z" fill="#4285F4" />
                      <path d="M17.6 17.4l-4.1-4.1v-.3l4.1-4.1.1.1 4.9 2.8c1.4.8 1.4 2.1 0 2.9l-4.9 2.8-.1-.1z" fill="#FBBC05" />
                      <path d="M17.7 17.3L13.5 13.1 1.1 25.5c.5.5 1.2.5 2.1.1l14.5-8.3" fill="#EA4335" />
                      <path d="M17.7 8.9L3.2.6C2.3.1 1.6.2 1.1.7l12.4 12.4 4.2-4.2z" fill="#34A853" />
                    </g>
                    <text x="41" y="15.5" fill="#FFFFFF" fontFamily="var(--font-sans)" fontSize="8.8" fontWeight="600" letterSpacing="0.5">
                      GET IT ON
                    </text>
                    <text x="40.5" y="31.5" fill="#FFFFFF" fontFamily="var(--font-sans)" fontSize="16" fontWeight="600" letterSpacing="-0.2">
                      Google Play
                    </text>
                  </svg>
                </a>
              </div>
            </div>
          </div>
          <div className="footer-columns">
            {footerColumns.map((col) => (
              // The Features column is generated from FEATURE_PAGES, so it grows
              // every time a landing page ships. Past ten links a single list
              // makes the footer badly lopsided, so a long column spans the grid
              // and flows its links into sub-columns instead.
              <div
                key={col.title}
                className={`footer-col${col.links.length > 10 ? ' footer-col-wide' : ''}`}
              >
                <p className="footer-col-title">{col.title}</p>
                <div className="footer-col-links">
                  {col.links.map((link) => {
                    if (link.page) {
                      return (
                        <Link to={`/${link.page}`} key={link.label}>{link.label}</Link>
                      );
                    }
                    if (link.href && link.href.startsWith('#')) {
                      return (
                        <NavHashLink key={link.label} href={link.href}>{link.label}</NavHashLink>
                      );
                    }
                    // `download` is passed through rather than assumed from the
                    // href: the Connect column's mailto and social links live on
                    // this same branch and must not acquire one.
                    return (
                      <a href={link.href} key={link.label} download={link.download}>
                        {link.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} {contactInfo.company}. All rights reserved.</p>
          <p className="footer-site">{contactInfo.website}</p>
        </div>
      </div>
    </footer>
  );
}

// Sticky WhatsApp bar for phones: appears once the visitor scrolls past the
// hero so the one conversion action is always a thumb-reach away. Hidden on
// desktop (CSS) and while the mobile menu is open.
function StickyMobileCTA({ menuOpen }) {
  const location = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let ticking = false;
    const update = () => {
      const next = window.scrollY > 560;
      setShow((prev) => (prev !== next ? next : prev));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`mobile-cta-bar${show && !menuOpen ? ' visible' : ''}`} aria-hidden={!show}>
      <WhatsAppCTA context="sticky-bar" message={pageWhatsAppMessage(location.pathname)} fullWidth />
    </div>
  );
}

function ModalMount() {
  const { open, setOpen, options } = usePhoneModal();
  // Spread, do not enumerate. This listed three named props until 2026-08-04,
  // which meant openWith({ destination }) was accepted by the context, stored,
  // and then silently dropped here. The demo CTA would have opened the calendar
  // with no error anywhere.
  return (
    <PhoneModal
      {...options}
      isOpen={open}
      onClose={() => setOpen(false)}
    />
  );
}

function LayoutInner() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef(null);

  useScrollToHash();

  // Any route change closes the menu, not just a tap on one of its links.
  // Browser back and forward used to leave the overlay open over the new page
  // with `lock-scroll` still on the body, so the page could not be scrolled and
  // nothing on screen explained why. The per-link closers below stay: on the
  // homepage NavHashLink scrolls with history.replaceState, which never moves
  // the router location, so this effect would not fire for the Pricing anchor.
  useEffect(() => {
    setMenuOpen(false);
    setFeaturesOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let ticking = false;
    const update = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev !== next ? next : prev));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('lock-scroll', menuOpen);
    return () => document.body.classList.remove('lock-scroll');
  }, [menuOpen]);

  const forceLightNav = location.pathname.startsWith('/blog');

  return (
    <div className="site-root">
      <Head>
        <script type="application/ld+json">{JSON.stringify(organizationSchema())}</script>
        <script type="application/ld+json">{JSON.stringify(webSiteSchema())}</script>
      </Head>
      <SiteHeader
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        scrolled={scrolled || forceLightNav}
        menuButtonRef={menuButtonRef}
        featuresOpen={featuresOpen}
        setFeaturesOpen={setFeaturesOpen}
      />
      <MobileMenu menuOpen={menuOpen} setMenuOpen={setMenuOpen} menuButtonRef={menuButtonRef} />
      <Outlet />
      <SiteFooter />
      <StickyMobileCTA menuOpen={menuOpen} />
      <ModalMount />
    </div>
  );
}

function Layout() {
  return (
    <PhoneModalProvider>
      <LayoutInner />
    </PhoneModalProvider>
  );
}

export default Layout;
