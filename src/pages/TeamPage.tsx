import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb, PartnerStrip } from '../components/SiteLayout';
import { TEAM_COPY, TEAM_MEMBERS } from '../data/siteContent';

type TeamTab = 'all' | 'core' | 'advisory';

export const TeamPage: React.FC = () => {
  const [tab, setTab] = useState<TeamTab>('all');

  const coreMembers = TEAM_MEMBERS.filter((m) => m.group === 'core');
  const advisoryMembers = TEAM_MEMBERS.filter((m) => m.group === 'advisory');

  return (
    <>
      {/* 1. Hero */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Team' }]} />
          <div className="page-header-inner">
            <h1>{TEAM_COPY.heroHeading}</h1>
            <p className="lead" style={{ marginBottom: 28 }}>
              {TEAM_COPY.heroIntro}
            </p>
            <Link to="/contact-us" className="btn-primary">
              Contact us
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Rooted in EPFL Research */}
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
            <span className="eyebrow">{TEAM_COPY.rootedEyebrow}</span>
            <h2>{TEAM_COPY.rootedHeading}</h2>
            {TEAM_COPY.rootedParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Team Directory */}
      <section className="band">
        <div className="container">
          <span className="eyebrow">Team members</span>

          <div className="underline-tabs" role="tablist" aria-label="Filter team members">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'core', label: 'Core team' },
                { id: 'advisory', label: 'Advisory board' },
              ] as { id: TeamTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`underline-tab ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {(tab === 'all' || tab === 'core') && (
            <>
              <h2 className="team-section-title">Core team</h2>
              <div className="team-grid">
                {coreMembers.map((m) => (
                  <article key={m.id} className="person-card">
                    <div className="person-head">
                      <span className="person-monogram">{m.initials}</span>
                      <div>
                        <h3>{m.name}</h3>
                        <div className="person-role">{m.role}</div>
                      </div>
                    </div>
                    <p className="person-tagline">{m.tagline}</p>
                    <p className="person-bio">{m.bio}</p>
                  </article>
                ))}
              </div>
            </>
          )}

          {(tab === 'all' || tab === 'advisory') && (
            <>
              <h2 className="team-section-title">Advisory board</h2>
              <div className="team-grid">
                {advisoryMembers.map((m) => (
                  <article key={m.id} className="person-card">
                    <div className="person-head">
                      <span className="person-monogram">{m.initials}</span>
                      <div>
                        <h3>{m.name}</h3>
                        <div className="person-role">{m.role}</div>
                      </div>
                    </div>
                    <p className="person-tagline">{m.tagline}</p>
                    <p className="person-bio">{m.bio}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <PartnerStrip />
      <CtaBanner />
    </>
  );
};
