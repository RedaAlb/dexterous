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
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Careers in Lausanne
              </span>
              <h1>
                Join our <span className="serif-accent">team</span>
              </h1>
              <p>{CAREERS_COPY.body}</p>
              <Link to="/contact-us" className="btn-primary">
                <span>Contact us</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <figure className="editorial-media photo-figure">
              <div className="photo-frame is-editorial-16-10">
                <img
                  src="/assets/news/04-our-new-home-biopole-supported-by-the-biop.webp"
                  alt="Biopôle life sciences campus in Epalinges, Lausanne — home of Dexterous Endoscopes"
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

      <section className="band surface-mist">
        <div className="container">
          <span className="eyebrow">
            <span className="eyebrow-dot is-cobalt" />
            Opportunities
          </span>
          <h2 style={{ marginTop: 10 }}>{CAREERS_COPY.sectionHeading}</h2>
          <div className="empty-positions">
            <p>{CAREERS_COPY.emptyNote}</p>
            <Link to="/contact-us" className="text-link">
              <span>Send a spontaneous inquiry</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBanner
        surface="white"
        eyebrow="Our platform"
        heading={CLINICAL_NEED_COPY.ctaHeading}
        body={CLINICAL_NEED_COPY.ctaBody}
        primaryLabel="Explore our technology"
        primaryTo="/technology"
      />
    </>
  );
};
