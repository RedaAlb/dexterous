import React from 'react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { BRAND_CONTACT } from '../data/siteContent';

export const LegalPage: React.FC<{ kind: 'privacy' | 'terms' }> = ({ kind }) => {
  const isPrivacy = kind === 'privacy';

  return (
    <section className="page-header-band">
      <div className="container container-narrow">
        <PageBreadcrumb
          items={[{ label: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions' }]}
        />
        <h1>{isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}</h1>

        <div className="legal-prose">
          <h2>{BRAND_CONTACT.swissOffice.lines[0]}</h2>
          <p>{BRAND_CONTACT.swissOffice.lines.slice(1).join(', ')}</p>
          <p>{BRAND_CONTACT.usOffice.lines.join(', ')}</p>
          <p>
            Contact:{' '}
            <a href={BRAND_CONTACT.emailHref} className="text-link">
              {BRAND_CONTACT.emailDisplay}
            </a>
          </p>
          <h2>Investigational Device Notice</h2>
          <p>{BRAND_CONTACT.disclaimer}</p>
        </div>
      </div>
    </section>
  );
};
