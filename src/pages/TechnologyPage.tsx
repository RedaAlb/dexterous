import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { ActiveTool, HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import {
  CLINICAL_APPLICATIONS,
  TECH_WORKFLOW_STEPS,
  TECHNOLOGY_COPY,
} from '../data/siteContent';

const INITIAL_HUD: HudSnapshot = {
  time: 5.9,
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
      engineRef.current?.seekTo(step.beatTime);
    });
  };

  const toggleMode = useCallback(() => {
    setInteractiveState((prev) => {
      if (prev.mode === 'cinema') {
        return { ...prev, mode: 'sandbox' };
      }
      requestAnimationFrame(() => {
        engineRef.current?.seekTo(TECH_WORKFLOW_STEPS[activeStepIdx].beatTime);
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
                  src="/images/news-epfl-feature.jpg"
                  alt="Contemporary Lausanne university research campus architecture"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Deep-Navy 5-Step Interactive 3D Walkthrough */}
      <section className="tech-dark-band">
        <div className="container">
          <span className="eyebrow">Variable Stiffness ENTscope</span>
          <h2>{TECHNOLOGY_COPY.stepsHeading}</h2>

          {/* Mobile-native horizontal step selector so 3D view stays immediately above */}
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
                    className={`tech-step-btn ${isActive ? 'active' : ''}`}
                    onClick={() => selectStep(idx)}
                  >
                    <span className="tech-step-num">0{s.step}</span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="tech-sticky-visual">
              <HeroCanvasCard
                aspect="1:1"
                interactiveState={interactiveState}
                hud={hud}
                exportProgress={null}
                engineRef={engineRef}
                onHudUpdate={handleHudUpdate}
                onInteractiveSync={handleInteractiveSync}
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

      {/* 3. Applications — Clean 2×2 Architectural Grid */}
      <section className="band">
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 48 }}>
            <span className="eyebrow">Scalable platform</span>
            <h2>{TECHNOLOGY_COPY.applicationsHeading}</h2>
            <p className="lead">{TECHNOLOGY_COPY.applicationsIntro}</p>
          </div>

          <div className="apps-photo-grid">
            {CLINICAL_APPLICATIONS.map((app) => (
              <article key={app.number} className="app-photo-card">
                <div className="editorial-photo-frame" style={{ marginBottom: 20 }}>
                  <img src={app.image} alt={app.imageAlt} loading="lazy" />
                </div>
                <div className="app-cell-top">
                  <span className="cell-index" style={{ marginBottom: 0 }}>
                    {app.number}
                  </span>
                  <span className={`app-status ${app.status.toLowerCase()}`}>
                    {app.status}
                  </span>
                </div>
                <h3>{app.title}</h3>
                <p>{app.description}</p>
              </article>
            ))}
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
