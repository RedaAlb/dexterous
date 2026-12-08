import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react';
import { BRAND_CONTACT, HOME_COPY, PARTNERS } from '../data/siteContent';
import { DexterousBrandLogo } from './ClinicalVisuals';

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

export const PartnerStrip: React.FC = () => {
  const doubled = [...PARTNERS, ...PARTNERS];
  return (
    <section className="partners-band" aria-label="Partners and supporters">
      <div className="marquee-viewport">
        <div className="marquee-track">
          {doubled.map((p, i) => (
            <a
              key={`${p.name}-${i}`}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="partner-wordmark"
            >
              {p.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CtaBanner: React.FC<{
  heading?: string;
  body?: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}> = ({
  heading = HOME_COPY.ctaHeading,
  body = HOME_COPY.ctaBody,
  primaryLabel = 'Contact us',
  primaryTo = '/contact-us',
  secondaryLabel = 'LinkedIn',
  secondaryHref = BRAND_CONTACT.linkedin,
}) => (
  <section className="cta-band">
    <div className="container">
      <div className="cta-panel">
        <h2>{heading}</h2>
        <p>{body}</p>
        <div className="cta-actions">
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

      {/* Quiet Swiss Glass Header */}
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

      {/* Serene Full-Height Mobile Navigation Overlay */}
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

      {/* Minimal Deep Surgical Navy Footer */}
      <footer className="site-footer">
        <div className="container footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand-link" aria-label="Dexterous Endoscopes Home">
              <DexterousBrandLogo dark compact />
            </Link>
            <p className="footer-address">
              StartLab · Route de la Corniche 5A, 1066 Epalinges, Switzerland
            </p>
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
            <Link to="/terms">Terms & Conditions</Link>
            <a href={BRAND_CONTACT.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <Link to="/studio" className="footer-studio-subtle">
              3D Studio
            </Link>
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
