import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Film,
  Gamepad2,
  HeartPulse,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Unlock,
} from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PartnerMarquee } from '../components/SiteLayout';
import { OrRoiCalculator } from '../components/OrRoiCalculator';
import { EpflResearchVisual } from '../components/ClinicalVisuals';
import {
  CREDIBILITY_STATS,
  NEWS_ARTICLES,
  STAKEHOLDER_BENEFITS,
  TEAM_MEMBERS,
} from '../data/siteContent';

const INITIAL_HUD: HudSnapshot = {
  time: 0,
  beat: STORY_BEATS[0],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
};

const BENEFIT_ICONS: Record<string, React.ReactNode> = {
  hospitals: <Building2 size={22} />,
  doctors: <Stethoscope size={22} />,
  patients: <HeartPulse size={22} />,
  insurers: <ShieldCheck size={22} />,
};

export const HomePage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: true,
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

  const updateState = useCallback((partial: Partial<InteractiveState>) => {
    setInteractiveState((prev) => ({ ...prev, ...partial }));
  }, []);

  const latestNews = NEWS_ARTICLES.slice(0, 3);
  const coreTeam = TEAM_MEMBERS.filter((m) => m.group === 'core');

  return (
    <>
      {/* 1. HERO SECTION — Live Interactive 3D ENTscope */}
      <section className="hero-section">
        <div className="container hero-grid-home">
          <div className="hero-copy-col">
            <Link to="/news/top100-swiss-startup-newcomer-of-the-year-2026" className="hero-award-pill">
              <Sparkles size={13.5} />
              <span>Top100 Swiss Startup Newcomer of the Year 2026</span>
              <ArrowRight size={13} />
            </Link>

            <h1>Empowering Doctors with Next-Gen Endoscopes</h1>

            <p className="hero-lead">
              We are developing endoscopes with variable stiffness, providing high control and
              advanced tissue dissection capabilities—enabling new types of minimally invasive
              procedures.
            </p>

            <div className="hero-cta-row">
              <Link to="/contact-us" className="btn-primary">
                Contact us
                <ArrowRight size={16} />
              </Link>
              <Link to="/technology" className="btn-secondary">
                Our Technology
              </Link>
            </div>

            <div className="hero-micro-note">
              <span>EPFL Spin-Off</span>
              <span>·</span>
              <span>Variable Stiffness ENTscope</span>
              <span>·</span>
              <Link to="/studio" className="inline-link">
                Open 3D Video Studio →
              </Link>
            </div>
          </div>

          <div className="hero-visual-col">
            <HeroCanvasCard
              aspect="1:1"
              interactiveState={interactiveState}
              hud={hud}
              macroDarken={macroDarken}
              exportProgress={null}
              engineRef={engineRef}
              onHudUpdate={handleHudUpdate}
            />

            {/* Sleek Inline 3D Interaction Strip */}
            <div className="hero-canvas-toolbar">
              <div className="segmented-control">
                <button
                  type="button"
                  className={`segmented-btn ${interactiveState.mode === 'cinema' ? 'active' : ''}`}
                  onClick={() => updateState({ mode: 'cinema', isPlaying: true })}
                >
                  <Film size={13} />
                  Auto Demo
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${interactiveState.mode === 'sandbox' ? 'active' : ''}`}
                  onClick={() => updateState({ mode: 'sandbox' })}
                >
                  <Gamepad2 size={13} />
                  Try Interactive 3D
                </button>
              </div>

              {interactiveState.mode === 'cinema' ? (
                <div className="toolbar-right-group">
                  <span className="beat-counter">
                    {hud.beat.index + 1}/8 · {hud.beat.shortLabel}
                  </span>
                  <button
                    type="button"
                    className="mini-icon-btn"
                    onClick={() => updateState({ isPlaying: !interactiveState.isPlaying })}
                    aria-label={interactiveState.isPlaying ? 'Pause animation' : 'Play animation'}
                  >
                    {interactiveState.isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`mini-action-btn ${interactiveState.sandboxRigid ? 'rigid' : 'soft'}`}
                  onClick={() => updateState({ sandboxRigid: !interactiveState.sandboxRigid })}
                >
                  {interactiveState.sandboxRigid ? <Lock size={13} /> : <Unlock size={13} />}
                  {interactiveState.sandboxRigid ? 'Unlock Soft' : 'Lock Rigid'}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREDIBILITY TELEMETRY STRIP (Deep Surgical Navy) */}
      <section className="credibility-strip-wrap">
        <div className="container">
          <div className="credibility-strip">
            {CREDIBILITY_STATS.map((stat) => (
              <div key={stat.label} className="credibility-item">
                <div className="credibility-val">{stat.value}</div>
                <div className="credibility-label">{stat.label}</div>
                <div className="credibility-detail">{stat.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SWISS RESEARCH & VENTURE PARTNER MARQUEE */}
      <PartnerMarquee />

      {/* 4. BENEFITS SECTION (Sticky Left + 4 Gradient Stakeholder Cards) */}
      <section className="section-pad">
        <div className="container benefits-split">
          <div className="benefits-sticky-left">
            <span className="eyebrow-pill">BENEFITS</span>
            <h2>Added value for all stakeholders</h2>
            <p className="section-lead">
              Our first product—the <strong>Variable Stiffness ENTscope</strong>—is engineered for
              complex sinus and larynx procedures, uniting atraumatic flexible reach with rigid
              dissection force.
            </p>
            <div className="benefits-left-links">
              <Link to="/clinical-need" className="btn-secondary">
                Explore the Clinical Need
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="benefits-cards-stack">
            {STAKEHOLDER_BENEFITS.map((item) => (
              <article key={item.id} className="benefit-card">
                <div className="benefit-card-top">
                  <div className="benefit-icon-box">{BENEFIT_ICONS[item.id]}</div>
                  <span className="benefit-metric-pill">{item.metricBadge}</span>
                </div>
                <span className="benefit-audience">{item.audience}</span>
                <h3>{item.headline}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Interactive Hospital OR Savings Estimator */}
        <div className="container" style={{ marginTop: 48 }}>
          <OrRoiCalculator />
        </div>
      </section>

      {/* 5. WHO WE ARE — EPFL Spin-Off Heritage */}
      <section className="section-pad section-tint">
        <div className="container two-col-feature">
          <div>
            <EpflResearchVisual />
          </div>

          <div className="feature-copy">
            <span className="eyebrow-pill">WHO WE ARE</span>
            <h2>The people behind Dexterous Endoscopes</h2>
            <p className="section-lead">
              Spun out of EPFL’s Laboratory of Intelligent Systems after more than{' '}
              <strong>8 years of foundational stiffness-modulation research</strong>, our team
              combines surgical robotics inventors, seasoned medtech QA/RA leaders, and clinical ENT
              & urology advisors from CHUV, Oxford, and Cambridge.
            </p>

            <div className="mini-team-chips">
              {coreTeam.map((m) => (
                <div key={m.id} className="mini-team-chip">
                  <span className="mini-avatar" style={{ background: m.accent }}>
                    {m.initials}
                  </span>
                  <div>
                    <strong>{m.name}</strong>
                    <span>{m.role}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 28 }}>
              <Link to="/team" className="btn-primary">
                Meet the team & advisors
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. NEWS & MILESTONES (Aligned Grid, Single Arrow, Clean Semantics) */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow-pill">NEWS & MILESTONES</span>
              <h2>Our latest achievements</h2>
            </div>
            <Link to="/news" className="btn-secondary">
              All news
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="news-grid-3">
            {latestNews.map((article) => (
              <article key={article.slug} className="news-card">
                <div className={`news-card-banner hue-${article.accentHue}`}>
                  <span className="news-banner-tag">{article.highlightTag}</span>
                  <span className="news-banner-date">{article.date}</span>
                </div>
                <div className="news-card-body">
                  <div className="news-meta-row">
                    <span className={`category-pill cat-${article.category.toLowerCase()}`}>
                      {article.category}
                    </span>
                    <span className="read-time">{article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.summary}</p>
                  <Link to={`/news/${article.slug}`} className="news-read-link">
                    Read article
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BOTTOM CTA BANNER */}
      <CtaBanner />
    </>
  );
};
