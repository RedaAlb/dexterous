import React from 'react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { BRAND_CONTACT } from '../data/siteContent';

export const LegalPage: React.FC<{ kind: 'privacy' | 'terms' }> = ({ kind }) => {
  const isPrivacy = kind === 'privacy';

  return (
    <section className="subpage-hero" style={{ paddingBottom: 72 }}>
      <div className="container article-container">
        <PageBreadcrumb
          items={[{ label: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions' }]}
        />
        <span className="eyebrow-pill">LEGAL · UPDATED 2026</span>
        <h1 className="article-title">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        <div className="legal-content">
          {isPrivacy ? (
            <>
              <h2>1. Data Controller</h2>
              <p>
                {BRAND_CONTACT.swissOffice.entity}, {BRAND_CONTACT.swissOffice.location},{' '}
                {BRAND_CONTACT.swissOffice.street}, {BRAND_CONTACT.swissOffice.city} (Contact:{' '}
                <a href={`mailto:${BRAND_CONTACT.email}`} className="inline-link">
                  {BRAND_CONTACT.email}
                </a>
                ).
              </p>
              <h2>2. Information We Collect</h2>
              <p>
                When you submit an inquiry or spontaneous career application through this website, we
                process only the contact details and message content you explicitly provide in order
                to respond to your clinical, partnership, or recruitment request.
              </p>
              <h2>3. Swiss FADP & EU GDPR Compliance</h2>
              <p>
                Personal data is handled in accordance with the Swiss Federal Act on Data Protection
                (FADP) and applicable European data protection standards. You may request access,
                correction, or deletion of your data at any time by writing to {BRAND_CONTACT.email}.
              </p>
            </>
          ) : (
            <>
              <h2>1. Company Information</h2>
              <p>
                This website is operated by {BRAND_CONTACT.swissOffice.entity} (
                {BRAND_CONTACT.swissOffice.location}, {BRAND_CONTACT.swissOffice.street},{' '}
                {BRAND_CONTACT.swissOffice.city}) and {BRAND_CONTACT.usOffice.entity} (
                {BRAND_CONTACT.usOffice.street}, {BRAND_CONTACT.usOffice.city}).
              </p>
              <h2>2. Investigational Device Notice</h2>
              <p>{BRAND_CONTACT.disclaimer}</p>
              <p>
                Content, 3D hardware simulations, and economic models presented on this site are
                provided for informational, educational, and preclinical discussion purposes only and
                do not constitute medical advice or commercial product claims.
              </p>
              <h2>3. Intellectual Property</h2>
              <p>
                All trademarks, brand marks, technical schematics, and visual content remain the
                intellectual property of Dexterous Endoscopes Sàrl.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
