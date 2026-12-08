import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { CtaBanner, PartnerStrip } from '../components/SiteLayout';
import { HOME_COPY, NEWS_ITEMS, STAKEHOLDER_BENEFITS } from '../data/siteContent';

const INITIAL_HUD: HudSnapshot = {
  time: 0,
  beat: STORY_BEATS[0],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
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

  const latestNews = NEWS_ITEMS.slice(0, 3);

  return (
    <>
      {/* 1. HERO — Calm Typography + Seamless Real-Time 3D ENTscope */}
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
              macroDarken={macroDarken}
              exportProgress={null}
              engineRef={engineRef}
              onHudUpdate={handleHudUpdate}
              inlineControls={{
                onToggleMode: toggleMode,
                onToggleRigid: toggleRigid,
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. QUIET MONOCHROME PARTNER STRIP */}
      <PartnerStrip />

      {/* 3. BENEFITS — Sticky Left + Clean 2×2 Hairline Architectural Grid */}
      <section className="band">
        <div className="container split-sticky">
          <div className="sticky-col">
            <span className="eyebrow">{HOME_COPY.benefitsEyebrow}</span>
            <h2>{HOME_COPY.benefitsHeading}</h2>
            <p className="lead">{HOME_COPY.benefitsIntro}</p>
          </div>

          <div className="hairline-grid-2">
            {STAKEHOLDER_BENEFITS.map((item) => (
              <article key={item.id} className="hairline-cell">
                <span className="cell-index">{item.num}</span>
                <h3>{item.audience}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHO WE ARE — Museum-Grade Swiss Robotics Lab Studio Photo */}
      <section className="band band-alabaster">
        <div className="container editorial-split">
          <div className="editorial-media">
            <div className="editorial-photo-frame">
              <img
                src="/images/epfl-robotics-lab.jpg"
                alt="Precision medical robotics optical alignment bench"
                loading="lazy"
              />
            </div>
          </div>

          <div className="editorial-copy">
            <span className="eyebrow">{HOME_COPY.whoEyebrow}</span>
            <h2>{HOME_COPY.whoHeading}</h2>
            <p>{HOME_COPY.whoBody}</p>
            <Link to="/team" className="text-link">
              Meet the team
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. NEWS — Minimal Monocle-Style Editorial Rows */}
      <section className="band">
        <div className="container">
          <div className="section-head-flex">
            <div>
              <span className="eyebrow">{HOME_COPY.newsEyebrow}</span>
              <h2>{HOME_COPY.newsHeading}</h2>
            </div>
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
                <div className="news-photo-thumb">
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                </div>
                <div className="news-photo-meta">
                  <span
                    className={`editorial-cat ${
                      item.category === 'Fundraising' ? 'is-fundraising' : ''
                    }`}
                  >
                    {item.category}
                  </span>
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
