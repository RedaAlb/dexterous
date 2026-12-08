import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { CAREERS_COPY, CLINICAL_NEED_COPY } from '../data/siteContent';

export const CareersPage: React.FC = () => {
  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Careers' }]} />
          <div className="editorial-split">
            <div className="editorial-copy">
              <span className="eyebrow">Join us!</span>
              <h1>{CAREERS_COPY.heading}</h1>
              <p>{CAREERS_COPY.body}</p>
              <Link to="/contact-us" className="btn-primary">
                Contact us
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="editorial-media">
              <div className="editorial-photo-frame">
                <img
                  src="/images/news-bioalps-bind.jpg"
                  alt="Swiss lakeside innovation terrace overlooking Lake Geneva and the Alps"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-alabaster">
        <div className="container">
          <span className="eyebrow">Careers</span>
          <h2>{CAREERS_COPY.sectionHeading}</h2>
          <div className="empty-positions">
            <p>{CAREERS_COPY.emptyNote}</p>
            <Link to="/contact-us" className="text-link">
              Contact us
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBanner
        heading={CLINICAL_NEED_COPY.ctaHeading}
        body={CLINICAL_NEED_COPY.ctaBody}
        primaryLabel="Learn more"
        primaryTo="/technology"
      />
    </>
  );
};
