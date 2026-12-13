import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { SinusProcedureVisual } from '../components/SinusProcedureVisual';
import {
  ApplicationItem,
  CLINICAL_APPLICATIONS,
  TECH_WORKFLOW_STEPS,
  TECHNOLOGY_COPY,
} from '../data/siteContent';

const AUTO_STEP_MS = 3500;

export const TechnologyPage: React.FC = () => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [activeAppId, setActiveAppId] = useState<ApplicationItem['id']>('ent');
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % TECH_WORKFLOW_STEPS.length);
    }, AUTO_STEP_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const handleSelectStep = (idx: number) => {
    setActiveStepIdx(idx);
    setIsAutoPlaying(false);
  };

  const activeAppIdx = CLINICAL_APPLICATIONS.findIndex((a) => a.id === activeAppId);
  const stepApplication = (delta: number) => {
    const nextIdx =
      (activeAppIdx + delta + CLINICAL_APPLICATIONS.length) % CLINICAL_APPLICATIONS.length;
    setActiveAppId(CLINICAL_APPLICATIONS[nextIdx].id);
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
      <section className="band">
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 40 }}>
            <h2>{TECHNOLOGY_COPY.applicationsHeading}</h2>
            <p className="lead">{TECHNOLOGY_COPY.applicationsIntro}</p>
          </div>

          <div className="anatomy-apps-grid">
            {/* Center Full-Body Anatomy Map with Interactive Pin Hotspots */}
            <div className="anatomy-center-stage">
              <div className="anatomy-figure-wrap">
                <img
                  src="/assets/tech/body-anatomy.webp"
                  alt="Full-body anatomical diagram mapping variable stiffness device applications"
                  className="anatomy-figure-img"
                />
                {CLINICAL_APPLICATIONS.map((app) => {
                  const isActive = activeAppId === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      className={`anatomy-pin-hotspot ${isActive ? 'active' : ''}`}
                      style={{ left: app.pinLeft, top: app.pinTop }}
                      onMouseEnter={() => setActiveAppId(app.id)}
                      onFocus={() => setActiveAppId(app.id)}
                      onClick={() => setActiveAppId(app.id)}
                      aria-label={`Application ${app.number}: ${app.title}`}
                    >
                      <span className="anatomy-pin-ring" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile-only synced 1–4 + prev/next switcher directly under skeleton */}
            <div className="anatomy-mobile-controls" role="tablist" aria-label="Select application">
              <button
                type="button"
                className="anatomy-mobile-arrow"
                onClick={() => stepApplication(-1)}
                aria-label="Previous application"
              >
                <ChevronLeft size={16} />
              </button>
              {CLINICAL_APPLICATIONS.map((app) => {
                const isActive = activeAppId === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`anatomy-mobile-tab ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveAppId(app.id)}
                  >
                    {app.number}
                  </button>
                );
              })}
              <button
                type="button"
                className="anatomy-mobile-arrow"
                onClick={() => stepApplication(1)}
                aria-label="Next application"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Four Clinical Application Cards synced to the Anatomy Diagram */}
            {CLINICAL_APPLICATIONS.map((app) => {
              const isActive = activeAppId === app.id;
              return (
                <article
                  key={app.id}
                  tabIndex={0}
                  className={`anatomy-app-card slot-${app.desktopSlot} ${isActive ? 'active' : ''}`}
                  onMouseEnter={() => setActiveAppId(app.id)}
                  onFocus={() => setActiveAppId(app.id)}
                  onClick={() => setActiveAppId(app.id)}
                  onTouchStart={handleCardTouchStart}
                  onTouchEnd={handleCardTouchEnd}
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
