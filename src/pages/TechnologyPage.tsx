import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { SinusProcedureVisual } from '../components/SinusProcedureVisual';
import {
  ApplicationItem,
  CLINICAL_APPLICATIONS,
  TECH_WORKFLOW_STEPS,
  TECHNOLOGY_COPY,
} from '../data/siteContent';

const AUTO_STEP_MS = 3500;
const AUTO_APP_MS = 4500;

export const TechnologyPage: React.FC = () => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [activeAppId, setActiveAppId] = useState<ApplicationItem['id']>('ent');
  const [isAppAutoPlaying, setIsAppAutoPlaying] = useState(true);
  const [isMobilePopoverOpen, setIsMobilePopoverOpen] = useState(true);
  const [isAppsInView, setIsAppsInView] = useState(false);
  const appsSectionRef = useRef<HTMLElement | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % TECH_WORKFLOW_STEPS.length);
    }, AUTO_STEP_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  useEffect(() => {
    const node = appsSectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsAppsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsAppsInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isAppAutoPlaying || !isAppsInView || !isMobilePopoverOpen) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReduced.matches) return;
    const mobileMq = window.matchMedia('(max-width: 720px)');

    const timer = window.setInterval(() => {
      if (!mobileMq.matches) return;
      setActiveAppId((prev) => {
        const idx = CLINICAL_APPLICATIONS.findIndex((a) => a.id === prev);
        const nextIdx = (idx + 1) % CLINICAL_APPLICATIONS.length;
        return CLINICAL_APPLICATIONS[nextIdx].id;
      });
    }, AUTO_APP_MS);

    return () => window.clearInterval(timer);
  }, [isAppAutoPlaying, isAppsInView, isMobilePopoverOpen]);

  const handleSelectStep = (idx: number) => {
    setActiveStepIdx(idx);
    setIsAutoPlaying(false);
  };

  const activeAppIdx = CLINICAL_APPLICATIONS.findIndex((a) => a.id === activeAppId);
  const activeApp = CLINICAL_APPLICATIONS[activeAppIdx] ?? CLINICAL_APPLICATIONS[0];

  const handleSelectApplication = (id: ApplicationItem['id']) => {
    setActiveAppId(id);
    setIsAppAutoPlaying(false);
    setIsMobilePopoverOpen(true);
  };

  const handleCloseMobilePopover = () => {
    setIsMobilePopoverOpen(false);
    setIsAppAutoPlaying(false);
  };

  const stepApplication = (delta: number) => {
    const nextIdx =
      (activeAppIdx + delta + CLINICAL_APPLICATIONS.length) % CLINICAL_APPLICATIONS.length;
    handleSelectApplication(CLINICAL_APPLICATIONS[nextIdx].id);
  };

  const handleCardTouchStart = (e: React.TouchEvent) => {
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleCardTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
    const dx = endX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) >= 40) {
      stepApplication(dx < 0 ? 1 : -1);
    }
  };

  return (
    <>
      {/* 1. Origin — EPFL Laboratory of Intelligent Systems */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Technology' }]} />
          <div className="editorial-split">
            <div className="editorial-copy">
              <h1>{TECHNOLOGY_COPY.originHeading}</h1>
              <p>{TECHNOLOGY_COPY.originBody}</p>
              <Link to="/team" className="text-link">
                Meet the team
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="editorial-media">
              <div className="editorial-photo-frame">
                <img
                  src="/assets/photos/epfl-lab.webp"
                  alt="Variable stiffness endoscope research at EPFL Laboratory of Intelligent Systems"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Animated Coronal Sinus 5-Step ENTscope Procedure (Light Clinical Surface) */}
      <section className="band band-alabaster">
        <div className="container">
          <div className="tech-section-head">
            <h2>{TECHNOLOGY_COPY.stepsHeading}</h2>
          </div>

          {/* Mobile step selector right above animated anatomy */}
          <div className="sinus-mobile-tabs" role="tablist" aria-label="Procedure steps">
            {TECH_WORKFLOW_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                role="tab"
                aria-selected={activeStepIdx === idx}
                className={`sinus-mobile-tab ${activeStepIdx === idx ? 'active' : ''}`}
                onClick={() => handleSelectStep(idx)}
              >
                {s.step}
              </button>
            ))}
          </div>

          <div className="procedure-grid">
            <div className="procedure-steps">
              {TECH_WORKFLOW_STEPS.map((s, idx) => {
                const isActive = activeStepIdx === idx;
                return (
                  <button
                    key={s.step}
                    type="button"
                    className={`procedure-step ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectStep(idx)}
                  >
                    <span className={`procedure-step-num ${s.state === 'rigid' ? 'is-rigid' : ''}`}>
                      {s.step}
                    </span>
                    <div className="procedure-step-body">
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="procedure-sticky-stage">
              <SinusProcedureVisual
                stepIndex={activeStepIdx}
                isAutoPlaying={isAutoPlaying}
                onToggleAutoPlay={() => setIsAutoPlaying((p) => !p)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Applications — Full-Body Anatomical Diagram + Authentic Device Illustrations */}
      <section className="band" ref={appsSectionRef}>
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 40 }}>
            <h2>{TECHNOLOGY_COPY.applicationsHeading}</h2>
            <p className="lead">{TECHNOLOGY_COPY.applicationsIntro}</p>
          </div>

          <div className="anatomy-apps-grid">
            {/* Center Full-Body Anatomy Map with Interactive Pin Hotspots & Mobile Outward Labels */}
            <div className="anatomy-center-stage">
              <div className="anatomy-figure-wrap">
                <img
                  src="/assets/tech/body-anatomy.webp"
                  alt="Full-body anatomical diagram mapping variable stiffness device applications"
                  className="anatomy-figure-img"
                />
                {CLINICAL_APPLICATIONS.map((app) => {
                  const isActive = activeAppId === app.id;
                  const isLeftPin = app.desktopSlot.startsWith('left');
                  return (
                    <button
                      key={app.id}
                      type="button"
                      className={`anatomy-pin-hotspot ${isLeftPin ? 'is-left' : 'is-right'} ${isActive ? 'active' : ''}`}
                      style={{ left: app.pinLeft, top: app.pinTop }}
                      onMouseEnter={() => setActiveAppId(app.id)}
                      onFocus={() => setActiveAppId(app.id)}
                      onClick={() => handleSelectApplication(app.id)}
                      aria-label={`Application ${app.number}: ${app.title}`}
                      aria-pressed={isActive}
                    >
                      <span className="anatomy-pin-ring" aria-hidden="true" />
                      <span className="anatomy-pin-label" aria-hidden="true">
                        <span className="anatomy-pin-label-title">{app.title}</span>
                        {app.status === 'Current' && (
                          <span className="anatomy-pin-label-tag">Current</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile-only on-skeleton detail card (auto-cycles until user interacts) */}
              {isMobilePopoverOpen ? (
                <div
                  className="anatomy-mobile-popover"
                  onTouchStart={handleCardTouchStart}
                  onTouchEnd={handleCardTouchEnd}
                  role="region"
                  aria-live="polite"
                  aria-label={`Selected application: ${activeApp.title}`}
                >
                  {isAppAutoPlaying && isAppsInView && (
                    <span
                      key={activeApp.id}
                      className="anatomy-popover-progress"
                      aria-hidden="true"
                    />
                  )}
                  <div className="anatomy-popover-head">
                    <div className="anatomy-popover-meta">
                      <span className="anatomy-card-num">{activeApp.number}</span>
                      <h3>{activeApp.title}</h3>
                    </div>
                    <div className="anatomy-popover-right">
                      <span className={`anatomy-card-status ${activeApp.status.toLowerCase()}`}>
                        {activeApp.status}
                      </span>
                      <button
                        type="button"
                        className="anatomy-popover-close"
                        onClick={handleCloseMobilePopover}
                        aria-label="Hide application card"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <p>{activeApp.description}</p>
                  <div className="anatomy-popover-art">
                    <img src={activeApp.deviceImage} alt={activeApp.deviceAlt} />
                  </div>
                </div>
              ) : (
                <p className="anatomy-mobile-hint">Tap any label on the figure to inspect</p>
              )}
            </div>

            {/* Four Clinical Application Cards (Desktop 2-around-1 cards / Mobile open compact list) */}
            {CLINICAL_APPLICATIONS.map((app) => {
              const isActive = activeAppId === app.id;
              return (
                <article
                  key={app.id}
                  tabIndex={0}
                  className={`anatomy-app-card slot-${app.desktopSlot} ${isActive ? 'active' : ''}`}
                  onMouseEnter={() => setActiveAppId(app.id)}
                  onFocus={() => setActiveAppId(app.id)}
                  onClick={() => handleSelectApplication(app.id)}
                >
                  <div className="anatomy-card-top">
                    <span className="anatomy-card-num">{app.number}</span>
                    <span className={`anatomy-card-status ${app.status.toLowerCase()}`}>
                      {app.status}
                    </span>
                  </div>
                  <h3>{app.title}</h3>
                  <p>{app.description}</p>
                  <div className="anatomy-device-art">
                    <img src={app.deviceImage} alt={app.deviceAlt} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Preclinical Evaluation CTA */}
      <CtaBanner
        heading={TECHNOLOGY_COPY.ctaHeading}
        body={TECHNOLOGY_COPY.ctaBody}
        primaryLabel="Contact us"
        primaryTo="/contact-us"
      />
    </>
  );
};
