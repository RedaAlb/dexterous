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
              <h1>{CAREERS_COPY.heading}</h1>
              <p>{CAREERS_COPY.body}</p>
              <Link to="/contact-us" className="btn-primary">
                Contact us
                <ArrowRight size={15} />
              </Link>
            </div>

            <figure className="editorial-media photo-figure">
              <div className="photo-frame">
                <img
                  src="/assets/news/04-our-new-home-biopole-supported-by-the-biop.png"
                  alt="Biopôle life sciences campus in Epalinges, Lausanne — home of Dexterous Endoscopes"
                  style={{ aspectRatio: '16 / 10' }}
                  loading="lazy"
                />
              </div>
              <figcaption className="photo-caption">
                Biopôle life sciences campus in Epalinges, Lausanne.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="band band-paper">
        <div className="container">
          <span className="section-label">Careers</span>
          <h2>{CAREERS_COPY.sectionHeading}</h2>
          <div className="empty-positions">
            <p>{CAREERS_COPY.emptyNote}</p>
            <Link to="/contact-us" className="text-link">
              Send a spontaneous inquiry
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBanner
        variant="white"
        heading={CLINICAL_NEED_COPY.ctaHeading}
        body={CLINICAL_NEED_COPY.ctaBody}
        primaryLabel="Explore our technology"
        primaryTo="/technology"
      />
    </>
  );
};
