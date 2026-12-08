import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink, Menu, Sparkles, X } from 'lucide-react';
import { BRAND_CONTACT, PARTNERS } from '../data/siteContent';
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
        <ChevronRight size={14} className="breadcrumb-sep" />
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

export const PartnerMarquee: React.FC<{ label?: string }> = ({
  label = 'Backed by leading Swiss research, clinical & venture institutions',
}) => {
  const doubled = [...PARTNERS, ...PARTNERS];
  return (
    <section className="partners-section" aria-label="Partners and supporters">
      <div className="container">
        <p className="partners-eyebrow">{label}</p>
      </div>
      <div className="marquee-viewport">
        <div className="marquee-track">
          {doubled.map((p, i) => (
            <a
              key={`${p.name}-${i}`}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="partner-chip"
              title={`${p.name} — ${p.category}`}
            >
              <span className="partner-chip-name">{p.shortTag}</span>
              <span className="partner-chip-cat">{p.category}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CtaBanner: React.FC<{
  eyebrow?: string;
  headline?: string;
  subcopy?: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  secondaryExternal?: boolean;
}> = ({
  eyebrow = 'PRECLINICAL & STRATEGIC PARTNERSHIPS',
  headline = 'Transforming Medical Procedures Today',
  subcopy = 'Whether you are an ENT surgeon evaluating next-generation instrumentation, a hospital leader, or a medtech investor—we would love to connect.',
  primaryLabel = 'Contact us',
  primaryTo = '/contact-us',
  secondaryLabel = 'Follow on LinkedIn',
  secondaryTo = BRAND_CONTACT.linkedin,
  secondaryExternal = true,
}) => (
  <section className="cta-section">
    <div className="container">
      <div className="cta-gradient-card">
        <span className="eyebrow-pill">{eyebrow}</span>
        <h2>{headline}</h2>
        <p>{subcopy}</p>
        <div className="cta-actions">
          <Link to={primaryTo} className="btn-primary">
            {primaryLabel}
            <ArrowRight size={16} />
          </Link>
          {secondaryExternal ? (
            <a
              href={secondaryTo}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              {secondaryLabel}
              <ExternalLink size={15} />
            </a>
          ) : (
            <Link to={secondaryTo} className="btn-secondary">
              {secondaryLabel}
            </Link>
          )}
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

  return (
    <div className="app-frame">
      <ScrollToTop />

      {/* Sticky Swiss Glass Navbar */}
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

          <div className="header-actions">
            <NavLink
              to="/studio"
              className={({ isActive }) => `nav-studio-pill ${isActive ? 'active' : ''}`}
              title="Open 3D ENTscope Video & Interactive Exporter Studio"
            >
              <Sparkles size={13.5} />
              3D Studio
            </NavLink>
            <Link to="/contact-us" className="btn-nav-outline">
              Contact us
            </Link>
            <a
              href={BRAND_CONTACT.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-nav-linkedin"
              aria-label="Dexterous Endoscopes LinkedIn"
            >
              LinkedIn
            </a>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mobile-drawer">
            <div className="container mobile-drawer-inner">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/studio"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                3D Video Studio
              </NavLink>
              <div className="mobile-drawer-ctas">
                <Link to="/contact-us" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Contact us
                </Link>
                <a
                  href={BRAND_CONTACT.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="site-main">{children}</main>

      {/* Deep Surgical Navy Footer (#1E2A44) */}
      <footer className="site-footer">
        <div className="container footer-top">
          <div className="footer-brand-col">
            <Link to="/" aria-label="Dexterous Endoscopes Home">
              <DexterousBrandLogo dark />
            </Link>
            <p className="footer-tagline">
              EPFL robotics spin-off pioneering variable stiffness endoscopes for precise,
              minimally invasive surgical procedures.
            </p>
            <div className="footer-offices-mini">
              <span>Epalinges, Switzerland (StartLab · Biopôle)</span>
              <span>·</span>
              <span>Dover, DE, USA</span>
            </div>
          </div>

          <div className="footer-links-col">
            <div className="footer-col-title">Platform</div>
            <Link to="/clinical-need">Clinical Need</Link>
            <Link to="/technology">Technology</Link>
            <Link to="/studio">3D Animation Studio</Link>
          </div>

          <div className="footer-links-col">
            <div className="footer-col-title">Company</div>
            <Link to="/team">Team & Advisors</Link>
            <Link to="/news">News & Milestones</Link>
            <Link to="/careers">Careers</Link>
          </div>

          <div className="footer-cta-col">
            <div className="footer-col-title">Connect</div>
            <Link to="/contact-us" className="btn-footer-white">
              Contact us
              <ArrowRight size={15} />
            </Link>
            <a href={`mailto:${BRAND_CONTACT.email}`} className="footer-email-link">
              {BRAND_CONTACT.email}
            </a>
            <a
              href={BRAND_CONTACT.linkedin}
              target="_blank"
              rel="noreferrer"
              className="footer-email-link"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 2026 Dexterous Endoscopes Sàrl. All rights reserved.</span>
          <div className="footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
          </div>
        </div>
      </footer>

      {/* Regulatory Compliance Strip */}
      <div className="disclaimer-strip">
        <div className="container">{BRAND_CONTACT.disclaimer}</div>
      </div>
    </div>
  );
};
