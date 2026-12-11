import React from 'react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { StiffnessTradeoffSchematic } from '../components/ClinicalVisuals';
import { CLINICAL_NEED_COPY } from '../data/siteContent';

export const ClinicalNeedPage: React.FC = () => {
  return (
    <>
      {/* 1. Intro */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Clinical need' }]} />
          <div className="page-header-inner">
            <h1>{CLINICAL_NEED_COPY.heading}</h1>
            <p className="lead">{CLINICAL_NEED_COPY.intro}</p>
          </div>
        </div>
      </section>

      {/* 2. Challenge in Sinus Surgeries — Scientific Stiffness Trade-Off Schematic */}
      <section className="band band-paper">
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 36 }}>
            <span className="section-label">Challenge in sinus surgeries</span>
            <h2>{CLINICAL_NEED_COPY.sinusHeading}</h2>
          </div>

          <StiffnessTradeoffSchematic />

          <div className="comparison-columns">
            {CLINICAL_NEED_COPY.sinusCards.map((card, idx) => (
              <article key={card.label} className="comparison-col">
                <div className="comparison-tag">
                  <span className={`comparison-dot ${idx === 1 ? 'is-soft' : ''}`} />
                  {card.label}
                </div>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Challenge in Larynx Surgeries — Authentic Clinical Illustration */}
      <section className="band">
        <div className="container editorial-split reverse">
          <figure className="editorial-media photo-figure">
            <div className="photo-frame">
              <img
                src="/assets/photos/larynx-clinical.webp"
                alt="Clinical illustration of soft endoscope limitations during larynx and base-of-tongue procedures"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption">
              Retroflexion angles at the base of the tongue amplify tip tremor in conventional flexible scopes.
            </figcaption>
          </figure>

          <div className="editorial-copy">
            <span className="section-label">Challenge in larynx surgeries</span>
            <h2>{CLINICAL_NEED_COPY.larynxHeading}</h2>

            <div className="larynx-list">
              {CLINICAL_NEED_COPY.larynxPoints.map((pt) => (
                <article key={pt.lead} className="larynx-item">
                  <h3>{pt.lead}</h3>
                  <p>{pt.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Solution Closing Band */}
      <CtaBanner
        variant="paper"
        heading={CLINICAL_NEED_COPY.ctaHeading}
        body={CLINICAL_NEED_COPY.ctaBody}
        primaryLabel="Explore our technology"
        primaryTo="/technology"
      />
    </>
  );
};
