import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react';
import { BRAND_CONTACT, PARTNERS } from '../data/siteContent';
import { BrandCurveRule, DexterousBrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/clinical-need', label: 'Clinical Need' },
  { to: '/technology', label: 'Technology' },
  { to: '/team', label: 'Team' },
  { to: '/news', label: 'News' },
  { to: '/careers', label: 'Careers' },
];

export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const PageBreadcrumb: React.FC<{
  items: { label: string; to?: string }[];
}> = ({ items }) => (
  <nav className="breadcrumb" aria-label="Breadcrumb">
    <Link to="/" className="breadcrumb-link">
      Home
    </Link>
    {items.map((item, idx) => (
      <React.Fragment key={item.label + idx}>
        <ChevronRight size={13} className="breadcrumb-sep" />
        {item.to ? (
          <Link to={item.to} className="breadcrumb-link">
            {item.label}
          </Link>
        ) : (
          <span className="breadcrumb-current">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);

/**
 * Borderless, optically balanced 2-row institutional partner showcase.
 * Zero spreadsheet lines; calm slate resting state warming to natural color on hover.
 */
export const PartnerStrip: React.FC<{ label?: string; surface?: 'white' | 'mist' }> = ({
  label = 'Supported by Swiss & European research and clinical partners',
  surface = 'white',
}) => (
  <section
    className={`partners-band surface-${surface}`}
    aria-label="Partners and institutional supporters"
  >
    <div className="container">
      <div className="partners-header">
        <span className="eyebrow">{label}</span>
      </div>
      <div className="partners-logo-grid">
        {PARTNERS.map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="partner-logo-item"
            title={p.name}
          >
            <img src={p.logo} alt={p.name} loading="lazy" />
          </a>
        ))}
      </div>
    </div>
  </section>
);

/**
 * Purposeful editorial chapter bridge used sparingly to guide readers to a specific next page
 * (never stamped redundantly above the footer on every page).
 */
export const CtaBanner: React.FC<{
  eyebrow?: string;
  heading: string;
  body: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  surface?: 'white' | 'mist';
}> = ({
  eyebrow,
  heading,
  body,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
  surface = 'mist',
}) => (
  <section className={`editorial-bridge surface-${surface}`}>
    <div className="container bridge-inner">
      <div className="bridge-copy">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{heading}</h2>
        <p>{body}</p>
      </div>
      <div className="bridge-actions">
        <Link to={primaryTo} className="btn-primary">
          <span>{primaryLabel}</span>
          <ArrowRight size={15} />
        </Link>
        {secondaryLabel && secondaryTo && (
          <Link to={secondaryTo} className="btn-secondary">
            <span>{secondaryLabel}</span>
          </Link>
        )}
      </div>
    </div>
  </section>
);

export const SiteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <div className="app-frame">
      <ScrollToTop />

      {/* Airy Translucent Porcelain Header */}
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="Dexterous Endoscopes Home">
            <DexterousBrandLogo compact />
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-right">
            <Link to="/contact-us" className="btn-header-primary">
              Contact us
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Refined Full-Screen Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="mobile-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="mobile-overlay-body">
            <nav className="mobile-nav-list">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={18} />
                </NavLink>
              ))}
            </nav>

            <div className="mobile-overlay-footer">
              <Link to="/contact-us" className="btn-primary mobile-full-btn">
                <span>Contact us</span>
                <ArrowRight size={16} />
              </Link>
              <a
                href={BRAND_CONTACT.linkedin}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary mobile-full-btn"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={15} />
              </a>
              <a href={BRAND_CONTACT.emailHref} className="mobile-overlay-email">
                {BRAND_CONTACT.emailDisplay}
              </a>
            </div>
          </div>
        </div>
      )}

      <main className="site-main">{children}</main>

      {/* Cohesive Architectural Obsidian Footer (No floating white CTA pill, no tacked-on light bar) */}
      <footer className="site-footer">
        <div className="container">
          {/* Zone 1: Integrated quiet conversation row */}
          <div className="footer-lead">
            <div className="footer-lead-copy">
              <span className="eyebrow eyebrow-light">Start a conversation</span>
              <h2 className="footer-lead-heading">
                Advancing minimally invasive surgery with{' '}
                <span className="serif-accent">variable stiffness</span>.
              </h2>
            </div>

            <div className="footer-lead-contact">
              <a href={BRAND_CONTACT.emailHref} className="footer-direct-email">
                {BRAND_CONTACT.emailDisplay}
              </a>
              <Link to="/contact-us" className="footer-inline-link">
                <span>Get in touch</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <BrandCurveRule dark />

          {/* Zone 2: Brand & office summary + balanced link columns */}
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand-link" aria-label="Dexterous Endoscopes Home">
                <DexterousBrandLogo dark compact />
              </Link>
              <p className="footer-tagline">
                EPFL spin-off developing next-generation variable stiffness endoscopes in Lausanne,
                Switzerland.
              </p>
              <div className="footer-offices">
                <div>
                  <span className="footer-office-label">Switzerland</span>
                  <p>
                    Route de la Corniche 5A, Bâtiment Alanine
                    <br />
                    1066 Epalinges
                  </p>
                </div>
                <div>
                  <span className="footer-office-label">United States</span>
                  <p>
                    1111B S Governors Ave STE 49401
                    <br />
                    Dover, DE 19904
                  </p>
                </div>
              </div>
            </div>

            <div className="footer-columns">
              <div className="footer-col">
                <span className="footer-col-title">Company</span>
                <nav className="footer-col-links" aria-label="Company navigation">
                  <Link to="/clinical-need">Clinical Need</Link>
                  <Link to="/technology">Technology</Link>
                  <Link to="/team">Team</Link>
                  <Link to="/news">News</Link>
                  <Link to="/careers">Careers</Link>
                </nav>
              </div>

              <div className="footer-col">
                <span className="footer-col-title">Connect</span>
                <nav className="footer-col-links" aria-label="Connect navigation">
                  <Link to="/contact-us">Contact us</Link>
                  <a href={BRAND_CONTACT.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                    <ArrowUpRight size={13} />
                  </a>
                  <Link to="/privacy-policy">Privacy Policy</Link>
                  <Link to="/terms">Terms &amp; Conditions</Link>
                </nav>
              </div>
            </div>
          </div>

          {/* Zone 3: Seamless integrated legal & regulatory base */}
          <div className="footer-legal-bar">
            <span className="footer-copyright">{BRAND_CONTACT.copyright}</span>
            <p className="footer-disclaimer">{BRAND_CONTACT.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
