import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { ActiveTool, HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { ApplicationSchematic } from '../components/ClinicalVisuals';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import {
  CLINICAL_APPLICATIONS,
  TECH_WORKFLOW_STEPS,
  TECHNOLOGY_COPY,
} from '../data/siteContent';

const INITIAL_HUD: HudSnapshot = {
  time: TECH_WORKFLOW_STEPS[0].beatTime,
  beat: STORY_BEATS[1],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
  callouts: [],
  rigidBounceHint: false,
};

export const TechnologyPage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: false,
    sandboxRigid: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  });
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  const handleHudUpdate = useCallback((nextHud: HudSnapshot) => {
    setHud(nextHud);
  }, []);

  const handleInteractiveSync = useCallback((partial: Partial<InteractiveState>) => {
    setInteractiveState((prev) => ({ ...prev, ...partial }));
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      engineRef.current?.seekTo(TECH_WORKFLOW_STEPS[0].beatTime);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const selectStep = (idx: number) => {
    const step = TECH_WORKFLOW_STEPS[idx];
    if (!step) return;
    setActiveStepIdx(idx);
    setInteractiveState((prev) => ({ ...prev, mode: 'cinema', isPlaying: false }));
    requestAnimationFrame(() => {
      engineRef.current?.animateToTime(step.beatTime, 0.5);
    });
  };

  const toggleMode = useCallback(() => {
    setInteractiveState((prev) => {
      if (prev.mode === 'cinema') {
        return { ...prev, mode: 'sandbox' };
      }
      requestAnimationFrame(() => {
        engineRef.current?.animateToTime(TECH_WORKFLOW_STEPS[activeStepIdx].beatTime, 0.42);
      });
      return { ...prev, mode: 'cinema', isPlaying: false };
    });
  }, [activeStepIdx]);

  const toggleRigid = useCallback(() => {
    setInteractiveState((prev) => ({ ...prev, sandboxRigid: !prev.sandboxRigid }));
  }, []);

  const handleTipSteerChange = useCallback((val: number) => {
    setInteractiveState((prev) => ({ ...prev, sandboxTipSteer: val }));
  }, []);

  const handleToggleTool = useCallback((tool: ActiveTool) => {
    setInteractiveState((prev) => ({ ...prev, sandboxTool: tool }));
  }, []);

  const currentApp = CLINICAL_APPLICATIONS.find((a) => a.status === 'Current') ?? CLINICAL_APPLICATIONS[0];
  const futureApps = CLINICAL_APPLICATIONS.filter((a) => a.status === 'Future');

  return (
    <>
      {/* 1. EPFL Origin Opening */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Technology' }]} />
          <div className="editorial-split">
            <div className="editorial-copy">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                EPFL Research
              </span>
              <h1>
                A technology born in the EPFL{' '}
                <span className="serif-accent">Laboratory</span> of Intelligent Systems
              </h1>
              <p>{TECHNOLOGY_COPY.originBody}</p>
              <Link to="/team" className="text-link">
                <span>Meet the team</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <figure className="editorial-media photo-figure">
              <div className="photo-frame is-editorial-4-3">
                <img
                  src="/assets/photos/epfl-lab.webp"
                  alt="EPFL Laboratory of Intelligent Systems in Lausanne, Switzerland"
                  loading="lazy"
                />
              </div>
              <figcaption className="photo-caption">
                EPFL Laboratory of Intelligent Systems, Lausanne — 8+ years of variable stiffness
                medical robotics research.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE DARK OBSIDIAN 5-STEP INTERACTIVE 3D SHOWCASE */}
      <section className="tech-obsidian-band">
        <div className="container">
          <div className="tech-obsidian-head">
            <span className="eyebrow eyebrow-light">Variable Stiffness ENTscope</span>
            <h2>
              From <span className="serif-accent">soft</span> navigation to{' '}
              <span className="serif-accent">rigid</span> surgical control
            </h2>
          </div>

          <div className="mobile-step-pills" role="tablist" aria-label="Procedure steps">
            {TECH_WORKFLOW_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                role="tab"
                aria-selected={activeStepIdx === idx}
                className={`mobile-step-pill ${activeStepIdx === idx ? 'active' : ''}`}
                onClick={() => selectStep(idx)}
              >
                0{s.step}
              </button>
            ))}
          </div>

          <div className="tech-sequence-grid">
            <div className="tech-steps-stack">
              {TECH_WORKFLOW_STEPS.map((s, idx) => {
                const isActive = interactiveState.mode === 'cinema' && activeStepIdx === idx;
                return (
                  <button
                    key={s.step}
                    type="button"
                    className={`tech-step-btn ${isActive ? 'active' : ''} ${
                      s.state === 'soft' ? 'is-soft' : ''
                    }`}
                    onClick={() => selectStep(idx)}
                  >
                    <span className="tech-step-num">0{s.step}</span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                      <span className="tech-step-state">
                        <span className="tech-step-state-dot" />
                        {s.state === 'soft' ? 'Flexible state' : 'Locked rigid state'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="tech-sticky-visual">
              <HeroCanvasCard
                aspect="1:1"
                variant="dark"
                interactiveState={interactiveState}
                hud={hud}
                exportProgress={null}
                engineRef={engineRef}
                onHudUpdate={handleHudUpdate}
                onInteractiveSync={handleInteractiveSync}
                hideStepCounter
                inlineControls={{
                  onToggleMode: toggleMode,
                  onToggleRigid: toggleRigid,
                  onTipSteerChange: handleTipSteerChange,
                  onToggleTool: handleToggleTool,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM APPLICATIONS — CURRENT FEATURED + FUTURE PIPELINE */}
      <section className="band surface-white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">
              <span className="eyebrow-dot is-cobalt" />
              Applications
            </span>
            <h2>
              Scalable across <span className="serif-accent">minimally invasive</span> procedures
            </h2>
            <p className="lead">{TECHNOLOGY_COPY.applicationsIntro}</p>
          </div>

          {/* Current Flagship Application */}
          <article className="apps-featured-card">
            <ApplicationSchematic id={currentApp.id} />
            <div className="apps-featured-copy">
              <span className="app-status-pill is-current">{currentApp.status} focus</span>
              <h3>{currentApp.title}</h3>
              <p>{currentApp.description}</p>
              <Link to="/clinical-need" className="text-link">
                <span>Read the clinical need</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </article>

          {/* Future Pipeline Applications */}
          <div className="apps-future-grid">
            {futureApps.map((app) => (
              <article key={app.id} className="app-card">
                <ApplicationSchematic id={app.id} />
                <div className="app-card-body">
                  <div>
                    <span className="app-status-pill is-future">{app.status}</span>
                  </div>
                  <h3>{app.title}</h3>
                  <p>{app.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Preclinical Evaluation Bridge */}
      <CtaBanner
        surface="mist"
        eyebrow="Clinical collaboration"
        heading={TECHNOLOGY_COPY.ctaHeading}
        body={TECHNOLOGY_COPY.ctaBody}
        primaryLabel="Join preclinical evaluation"
        primaryTo="/contact-us"
      />
    </>
  );
};
