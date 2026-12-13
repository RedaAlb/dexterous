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
            <h1>{CLINICAL_NEED_COPY.heading}</h1>
            <p className="lead">{CLINICAL_NEED_COPY.intro}</p>
          </div>
        </div>
      </section>

      {/* 2. Challenge in Sinus Surgeries — Clean Comparison Cards */}
      <section className="band band-alabaster">
        <div className="container">
          <div className="page-header-inner" style={{ marginBottom: 40 }}>
            <h2>{CLINICAL_NEED_COPY.sinusTitle}</h2>
            <p className="lead">{CLINICAL_NEED_COPY.sinusSubtitle}</p>
          </div>

          <div className="comparison-cards">
            {CLINICAL_NEED_COPY.sinusCards.map((card, idx) => (
              <article
                key={card.label}
                className={`comparison-card ${idx === 1 ? 'is-soft' : 'is-rigid'}`}
              >
                <h3>{card.label}</h3>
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
                src="/assets/photos/larynx-clinical.webp"
                alt="Clinical endoscopic visualization in laryngeal surgery"
              />
            </div>
          </div>

          <div className="editorial-copy">
            <h2>{CLINICAL_NEED_COPY.larynxTitle}</h2>
            <p className="lead" style={{ marginBottom: 28 }}>
              {CLINICAL_NEED_COPY.larynxSubtitle}
            </p>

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
