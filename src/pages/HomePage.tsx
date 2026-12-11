import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { ActiveTool, HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PartnerStrip } from '../components/SiteLayout';
import {
  HOME_COPY,
  NEWS_ITEMS,
  PROOF_FACTS,
  STAKEHOLDER_BENEFITS,
} from '../data/siteContent';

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
    engineRef.current?.seekTo(timeSec);
  }, []);

  const latestNews = NEWS_ITEMS.slice(0, 3);

  return (
    <>
      {/* 1. HERO — Verbatim Clinical Headline + Interactive 4-Step 3D Scope */}
      <section className="hero-band">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-origin-tag">EPFL Spin-off · Lausanne, Switzerland</span>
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

      {/* 2. QUIET FACTUAL PROOF STRIP (Verified copy figures only) */}
      <section className="proof-band" aria-label="Key clinical and research facts">
        <div className="container">
          <div className="proof-grid">
            {PROOF_FACTS.map((fact) => (
              <div key={fact.label} className="proof-cell">
                <div className="proof-value">{fact.value}</div>
                <div className="proof-label">{fact.label}</div>
                <p className="proof-detail">{fact.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INSTITUTIONAL PARTNER LOGO WALL (Real Logos, Calm Static Grid) */}
      <PartnerStrip />

      {/* 4. STAKEHOLDER VALUE — Clean Editorial Rows (No 01–04 boilerplate cards) */}
      <section className="band">
        <div className="container split-sticky">
          <div className="sticky-col">
            <span className="section-label">Benefits</span>
            <h2>{HOME_COPY.benefitsHeading}</h2>
            <p className="lead">{HOME_COPY.benefitsIntro}</p>
          </div>

          <div className="stakeholder-list">
            {STAKEHOLDER_BENEFITS.map((item) => (
              <article key={item.id} className="stakeholder-row">
                <div className="stakeholder-head">
                  <h3>{item.audience}</h3>
                  <span className="stakeholder-kicker">{item.kicker}</span>
                </div>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHO WE ARE — Real Preclinical Team Photograph */}
      <section className="band band-paper">
        <div className="container editorial-split">
          <figure className="editorial-media photo-figure">
            <div className="photo-frame is-square">
              <img
                src="/assets/photos/dexterous-team.webp"
                alt="Dexterous Endoscopes founders and CHUV ENT clinicians evaluating the variable stiffness endoscope prototype in the preclinical lab"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption">
              Preclinical usability evaluation with ENT clinicians and the Dexterous Endoscopes engineering team in Lausanne.
            </figcaption>
          </figure>

          <div className="editorial-copy">
            <span className="section-label">Who we are</span>
            <h2>{HOME_COPY.whoHeading}</h2>
            <p>{HOME_COPY.whoBody}</p>
            <Link to="/team" className="text-link">
              Meet the team
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. NEWSROOM PREVIEW — Latest 3 Real Milestones */}
      <section className="band">
        <div className="container">
          <div className="section-head-flex">
            <div>
              <span className="section-label">News</span>
              <h2>{HOME_COPY.newsHeading}</h2>
            </div>
            <Link to="/news" className="text-link">
              All {NEWS_ITEMS.length} updates
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="news-featured-grid">
            {latestNews.map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="news-featured-card"
              >
                <div className="news-thumb">
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                </div>
                <div className="news-meta-line">
                  <span
                    className={`news-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
                  {item.date && <span className="news-date">{item.date}</span>}
                </div>
                <h3 className="news-card-title">{item.title}</h3>
                {item.summary && (
                  <p className="news-card-summary">{item.summary}</p>
                )}
                <span className="news-read-more">
                  Read article
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SWISS HORIZONTAL CLOSING BAND */}
      <CtaBanner variant="paper" />
    </>
  );
};
