import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { ActiveTool, HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PartnerStrip } from '../components/SiteLayout';
import {
  HOME_COPY,
  NEWS_ITEMS,
  STAKEHOLDER_BENEFITS,
  StakeholderBenefit,
} from '../data/siteContent';

const BENEFIT_ICONS: Record<StakeholderBenefit['id'], React.ReactNode> = {
  hospitals: <Building2 size={20} strokeWidth={1.6} />,
  doctors: <Stethoscope size={20} strokeWidth={1.6} />,
  patients: <HeartPulse size={20} strokeWidth={1.6} />,
  insurers: <ShieldCheck size={20} strokeWidth={1.6} />,
};

const INITIAL_HUD: HudSnapshot = {
  time: 0,
  beat: STORY_BEATS[0],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
  callouts: [],
  rigidBounceHint: false,
};

export const HomePage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: true,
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

  const toggleMode = useCallback(() => {
    setInteractiveState((prev) =>
      prev.mode === 'cinema'
        ? { ...prev, mode: 'sandbox' }
        : { ...prev, mode: 'cinema', isPlaying: true }
    );
  }, []);

  const toggleRigid = useCallback(() => {
    setInteractiveState((prev) => ({ ...prev, sandboxRigid: !prev.sandboxRigid }));
  }, []);

  const handleTipSteerChange = useCallback((val: number) => {
    setInteractiveState((prev) => ({ ...prev, sandboxTipSteer: val }));
  }, []);

  const handleToggleTool = useCallback((tool: ActiveTool) => {
    setInteractiveState((prev) => ({ ...prev, sandboxTool: tool }));
  }, []);

  const handleSelectBeat = useCallback((timeSec: number) => {
    setInteractiveState((prev) => ({ ...prev, mode: 'cinema', isPlaying: true }));
    engineRef.current?.animateToTime(timeSec, 0.36);
  }, []);

  const latestNews = NEWS_ITEMS.slice(0, 3);

  return (
    <>
      {/* 1. HERO — Calm Typography + Self-Contained Real-Time 3D ENTscope */}
      <section className="hero-band">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>{HOME_COPY.heroTitle}</h1>
            <p className="lead">{HOME_COPY.heroBody}</p>
            <div className="hero-actions">
              <Link to="/contact-us" className="btn-primary">
                Contact us
                <ArrowRight size={15} />
              </Link>
              <Link to="/technology" className="btn-secondary">
                Our Technology
              </Link>
            </div>
          </div>

          <div className="hero-visual-col">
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
                onSelectBeat: handleSelectBeat,
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. QUIET MONOCHROME PARTNER STRIP */}
      <PartnerStrip />

      {/* 3. BENEFITS — Sticky Intro + Clean Open Stakeholder Cards */}
      <section className="band">
        <div className="container split-sticky">
          <div className="sticky-col">
            <h2>{HOME_COPY.benefitsHeading}</h2>
            <p className="lead">{HOME_COPY.benefitsIntro}</p>
          </div>

          <div className="benefits-grid">
            {STAKEHOLDER_BENEFITS.map((item) => (
              <article key={item.id} className="benefit-card">
                <div className="benefit-heading">
                  <span className="benefit-icon" aria-hidden="true">
                    {BENEFIT_ICONS[item.id]}
                  </span>
                  <h3>{item.audience}</h3>
                </div>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHO WE ARE — Authentic Company Team Photo */}
      <section className="band band-alabaster">
        <div className="container editorial-split">
          <div className="editorial-media">
            <div className="editorial-photo-frame">
              <img
                src="/assets/photos/dexterous-team.webp"
                alt="Dexterous Endoscopes team at Biopôle in Lausanne"
              />
            </div>
          </div>

          <div className="editorial-copy">
            <h2>{HOME_COPY.whoHeading}</h2>
            <p>{HOME_COPY.whoBody}</p>
            <Link to="/team" className="text-link">
              Meet the team
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. NEWS — Latest Achievements */}
      <section className="band">
        <div className="container">
          <div className="section-head-flex">
            <h2>{HOME_COPY.newsHeading}</h2>
            <Link to="/news" className="text-link">
              All news
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="news-photo-grid">
            {latestNews.map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="news-photo-card"
              >
                <div
                  className={`news-photo-thumb ${
                    item.imageFit === 'contain' ? 'is-contain' : ''
                  }`}
                >
                  <img src={item.image} alt={item.imageAlt} />
                </div>
                <div className="news-photo-meta">
                  <span
                    className={`editorial-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
                  {item.date && <span className="news-date">{item.date}</span>}
                </div>
                <h3 className="news-photo-title">{item.title}</h3>
                {item.summary && (
                  <p className="news-photo-summary">{item.summary}</p>
                )}
                <span className="news-photo-link">
                  Read more
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CLOSING CTA */}
      <CtaBanner />
    </>
  );
};
