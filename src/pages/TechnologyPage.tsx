import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Cpu, FileCheck2, Gamepad2, Lock, Unlock } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { ApplicationSchematicSvg, EpflResearchVisual } from '../components/ClinicalVisuals';
import { TabletPlatformCard } from '../components/TabletPlatformCard';
import { CLINICAL_APPLICATIONS, TECH_WORKFLOW_STEPS } from '../data/siteContent';

const INITIAL_HUD: HudSnapshot = {
  time: 3.1,
  beat: STORY_BEATS[0],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
};

export const TechnologyPage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: false,
    sandboxRigid: false,
    sandboxXray: false,
    sandboxLed: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  });
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [macroDarken, setMacroDarken] = useState(0);

  const handleHudUpdate = useCallback((nextHud: HudSnapshot, nextDarken: number) => {
    setHud(nextHud);
    setMacroDarken(nextDarken);
  }, []);

  // Seek initial 3D viewport to Step 1 (curved soft navigation pose) on mount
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
    setInteractiveState((prev) => ({
      ...prev,
      mode: 'cinema',
      isPlaying: false,
    }));
    // Small timeout ensures engine switches to cinema before seeking cleanly
    requestAnimationFrame(() => {
      engineRef.current?.seekTo(step.beatTime);
    });
  };

  return (
    <>
      {/* 1. EPFL Origin Hero */}
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Technology' }]} />
          <div className="two-col-feature">
            <div>
              <span className="eyebrow-pill">EPFL LABORATORY OF INTELLIGENT SYSTEMS</span>
              <h1>Next-Generation Variable Stiffness Endoscopy</h1>
              <p className="hero-lead">
                Born from over <strong>8 years of surgical robotics research</strong> at EPFL’s
                Laboratory of Intelligent Systems, our proprietary stiffness-modulation platform
                lets a single slim endoscope behave like both a flexible catheter and a rigid
                surgical instrument on demand.
              </p>

              <div className="tech-heritage-pills">
                <div className="heritage-pill">
                  <Cpu size={17} />
                  <div>
                    <strong>8+ Years</strong>
                    <span>EPFL R&D</span>
                  </div>
                </div>
                <div className="heritage-pill">
                  <FileCheck2 size={17} />
                  <div>
                    <strong>3 Patents</strong>
                    <span>Core IP Portfolio</span>
                  </div>
                </div>
                <div className="heritage-pill">
                  <BookOpen size={17} />
                  <div>
                    <strong>6 Papers</strong>
                    <span>Incl. Science Journals</span>
                  </div>
                </div>
              </div>
            </div>

            <EpflResearchVisual />
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE DARK-NAVY INTERACTIVE 5-STEP 3D WORKFLOW */}
      <section className="dark-band-section">
        <div className="container">
          <div className="dark-band-header">
            <div>
              <span className="eyebrow-pill is-dark">INTERACTIVE 5-STEP CLINICAL WORKFLOW</span>
              <h2>Enabling New Minimally Invasive ENT Procedures</h2>
              <p>
                Click any procedural stage below to inspect the live 3D Variable Stiffness ENTscope
                at that exact moment—or switch into 3D Sandbox to bend and lock the shaft yourself.
              </p>
            </div>
            <div className="segmented-control on-dark">
              <button
                type="button"
                className={`segmented-btn ${interactiveState.mode === 'cinema' ? 'active' : ''}`}
                onClick={() => {
                  setInteractiveState((prev) => ({ ...prev, mode: 'cinema', isPlaying: false }));
                  requestAnimationFrame(() =>
                    engineRef.current?.seekTo(TECH_WORKFLOW_STEPS[activeStepIdx].beatTime)
                  );
                }}
              >
                5-Step Guide
              </button>
              <button
                type="button"
                className={`segmented-btn ${interactiveState.mode === 'sandbox' ? 'active' : ''}`}
                onClick={() => setInteractiveState((prev) => ({ ...prev, mode: 'sandbox' }))}
              >
                <Gamepad2 size={13.5} />
                Free 3D Sandbox
              </button>
            </div>
          </div>

          <div className="tech-walkthrough-grid">
            {/* Left: Interactive 5-Step Accordion/Selector */}
            <div className="tech-steps-list">
              {TECH_WORKFLOW_STEPS.map((s, idx) => {
                const isActive = interactiveState.mode === 'cinema' && activeStepIdx === idx;
                return (
                  <button
                    key={s.step}
                    type="button"
                    className={`tech-step-card ${isActive ? 'active' : ''}`}
                    onClick={() => selectStep(idx)}
                  >
                    <div className="tech-step-top">
                      <span className="tech-step-num">0{s.step}</span>
                      <span className={`tech-state-chip state-${s.state}`}>
                        {s.state === 'rigid' ? <Lock size={11} /> : <Unlock size={11} />}
                        {s.durationTag}
                      </span>
                    </div>
                    <h3>{s.title}</h3>
                    <p>{s.description}</p>
                    <div className="tech-step-advantage">{s.clinicalAdvantage}</div>
                  </button>
                );
              })}
            </div>

            {/* Right: Sticky Live 3D ENTscope Canvas */}
            <div className="tech-3d-sticky">
              <HeroCanvasCard
                aspect="1:1"
                interactiveState={interactiveState}
                hud={hud}
                macroDarken={macroDarken}
                exportProgress={null}
                engineRef={engineRef}
                onHudUpdate={handleHudUpdate}
              />

              <div className="tech-canvas-actions">
                {interactiveState.mode === 'cinema' ? (
                  <button
                    type="button"
                    className="btn-footer-white"
                    onClick={() =>
                      setInteractiveState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))
                    }
                  >
                    {interactiveState.isPlaying ? 'Pause Full 26s Loop' : 'Play Full 26s Animation'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-footer-white"
                    onClick={() =>
                      setInteractiveState((prev) => ({
                        ...prev,
                        sandboxRigid: !prev.sandboxRigid,
                      }))
                    }
                  >
                    {interactiveState.sandboxRigid ? 'Unlock to Soft State' : 'Pull Trigger (Lock Rigid)'}
                  </button>
                )}
                <Link to="/studio" className="tech-studio-link">
                  Open Video Exporter →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STANDARDIZED TABLET PLATFORM CONSOLE */}
      <section className="section-pad">
        <div className="container">
          <TabletPlatformCard />
        </div>
      </section>

      {/* 4. CLINICAL APPLICATIONS 2×2 ROADMAP */}
      <section className="section-pad section-tint">
        <div className="container">
          <div className="section-intro-center">
            <span className="eyebrow-pill">PLATFORM SCALABILITY</span>
            <h2>Clinical Applications Roadmap</h2>
            <p>
              Our core variable-stiffness architecture launches first in ENT sinus and larynx
              procedures, with clear platform expansion across interventional medicine.
            </p>
          </div>

          <div className="apps-grid-2x2">
            {CLINICAL_APPLICATIONS.map((app) => (
              <article key={app.id} className={`app-card ${app.status === 'Current' ? 'is-current' : ''}`}>
                <div className="app-card-visual">
                  <ApplicationSchematicSvg kind={app.id} />
                </div>
                <div className="app-card-content">
                  <span className={`app-status-pill status-${app.status.toLowerCase()}`}>
                    {app.status}
                  </span>
                  <h3>{app.title}</h3>
                  <div className="app-subtitle">{app.subtitle}</div>
                  <p>{app.description}</p>
                  <div className="app-impact">{app.clinicalImpact}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SURGEON EVALUATION CTA */}
      <CtaBanner
        eyebrow="CLINICAL EVALUATION PROGRAM"
        headline="Help Shape the Next Generation of Endoscopes"
        subcopy="We are actively collaborating with ENT surgeons for preclinical bench testing and ergonomic usability evaluations. Reach out to schedule a hands-on session."
        primaryLabel="Join Usability Evaluation"
        primaryTo="/contact-us"
        secondaryLabel="Meet Our Clinical Advisors"
        secondaryTo="/team"
        secondaryExternal={false}
      />
    </>
  );
};
