import React from 'react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { CLINICAL_NEED_COPY } from '../data/siteContent';

export const ClinicalNeedPage: React.FC = () => {
  return (
    <>
      {/* 1. Intro */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Clinical need' }]} />
          <div className="page-header-inner">
            <span className="eyebrow">Clinical need</span>
            <h1>{CLINICAL_NEED_COPY.heading}</h1>
            <p className="lead">{CLINICAL_NEED_COPY.intro}</p>
          </div>
        </div>
      </section>

      {/* 2. Challenge in Sinus Surgeries */}
      <section className="band band-alabaster">
        <div className="container">
          <div className="editorial-split" style={{ marginBottom: 56 }}>
            <div className="editorial-copy">
              <span className="eyebrow">{CLINICAL_NEED_COPY.sinusEyebrow}</span>
              <h2>{CLINICAL_NEED_COPY.sinusHeading}</h2>
            </div>
            <div className="editorial-media">
              <div className="editorial-photo-frame">
                <img
                  src="/images/larynx-anatomy-studio.jpg"
                  alt="Translucent frosted glass curved anatomical channel with variable stiffness endoscope"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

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

      {/* 3. Challenge in Larynx Surgeries */}
      <section className="band">
        <div className="container editorial-split reverse">
          <div className="editorial-media">
            <div className="editorial-photo-frame">
              <img
                src="/images/clinical-optics-macro.jpg"
                alt="Precision brushed titanium endoscopic distal optical tip"
                loading="lazy"
              />
            </div>
          </div>

          <div className="editorial-copy">
            <span className="eyebrow">{CLINICAL_NEED_COPY.larynxEyebrow}</span>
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

      {/* 4. Solution CTA */}
      <CtaBanner
        heading={CLINICAL_NEED_COPY.ctaHeading}
        body={CLINICAL_NEED_COPY.ctaBody}
        primaryLabel="Learn more"
        primaryTo="/technology"
      />
    </>
  );
};
