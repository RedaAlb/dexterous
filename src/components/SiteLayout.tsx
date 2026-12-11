import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react';
import { BRAND_CONTACT, HOME_COPY, PARTNERS } from '../data/siteContent';
import { DexterousBrandLogo } from './BrandLogo';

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
 * Calm, institutional monochrome logo wall (replaces generic scrolling SaaS marquee).
 */
export const PartnerStrip: React.FC<{ label?: string }> = ({
  label = 'Supported by Swiss & European research and clinical partners',
}) => (
  <section className="partners-band" aria-label="Partners and institutional supporters">
    <div className="container">
      <div className="partners-header">
        <span className="mono-label">{label}</span>
      </div>
      <div className="partners-logo-grid">
        {PARTNERS.map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="partner-logo-cell"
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
 * Restrained Swiss horizontal closing band (replaces repeated rounded gradient SaaS CTA box).
 */
export const CtaBanner: React.FC<{
  heading?: string;
  body?: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  variant?: 'paper' | 'white';
}> = ({
  heading = HOME_COPY.ctaHeading,
  body = HOME_COPY.ctaBody,
  primaryLabel = 'Contact us',
  primaryTo = '/contact-us',
  secondaryLabel = 'LinkedIn',
  secondaryHref = BRAND_CONTACT.linkedin,
  variant = 'paper',
}) => (
  <section className={`closing-band ${variant === 'paper' ? 'is-paper' : ''}`}>
    <div className="container closing-inner">
      <div className="closing-copy">
        <h2>{heading}</h2>
        <p>{body}</p>
      </div>
      <div className="closing-actions">
        <Link to={primaryTo} className="btn-primary">
          {primaryLabel}
          <ArrowRight size={15} />
        </Link>
        <a
          href={secondaryHref}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary"
        >
          {secondaryLabel}
          <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  </section>
);

export const SiteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <div className="app-frame">
      <ScrollToTop />

      {/* Clean Swiss Editorial Header */}
      <header className="site-header">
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

      {/* Clean Full-Height Mobile Navigation Overlay */}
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
                Contact us
                <ArrowRight size={16} />
              </Link>
              <a
                href={BRAND_CONTACT.linkedin}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary mobile-full-btn"
              >
                LinkedIn
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}

      <main className="site-main">{children}</main>

      {/* Authoritative Deep-Navy Institutional Footer (no internal demo links) */}
      <footer className="site-footer">
        <div className="container footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand-link" aria-label="Dexterous Endoscopes Home">
              <DexterousBrandLogo dark compact />
            </Link>
            <p className="footer-address">
              Route de la Corniche 5A, 1066 Epalinges, Switzerland
            </p>
            <a href={BRAND_CONTACT.emailHref} className="footer-email">
              {BRAND_CONTACT.emailDisplay}
            </a>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <Link to="/clinical-need">Clinical Need</Link>
            <Link to="/technology">Technology</Link>
            <Link to="/team">Team</Link>
            <Link to="/news">News</Link>
            <Link to="/careers">Careers</Link>
          </nav>

          <div className="footer-actions">
            <Link to="/contact-us" className="btn-footer-white">
              Contact us
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>{BRAND_CONTACT.copyright}</span>
          <div className="footer-meta-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <a href={BRAND_CONTACT.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      {/* Regulatory Disclaimer Strip */}
      <div className="disclaimer-strip">
        <div className="container">{BRAND_CONTACT.disclaimer}</div>
      </div>
    </div>
  );
};
