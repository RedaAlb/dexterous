import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail } from 'lucide-react';
import { CtaBanner, PageBreadcrumb, PartnerMarquee } from '../components/SiteLayout';
import { EpflResearchVisual } from '../components/ClinicalVisuals';
import { BRAND_CONTACT, TEAM_MEMBERS, TeamMember } from '../data/siteContent';

type TeamFilter = 'all' | 'core' | 'business' | 'clinical';

const GROUP_LABELS: Record<TeamMember['group'], string> = {
  core: 'Core Leadership',
  business: 'Business & Regulatory Advisory',
  clinical: 'Clinical Advisory Board',
};

export const TeamPage: React.FC = () => {
  const [filter, setFilter] = useState<TeamFilter>('all');

  const visibleMembers =
    filter === 'all' ? TEAM_MEMBERS : TEAM_MEMBERS.filter((m) => m.group === filter);

  const groupsToRender: TeamMember['group'][] =
    filter === 'all' ? ['core', 'business', 'clinical'] : [filter];

  return (
    <>
      {/* Hero */}
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Team' }]} />
          <div className="two-col-feature">
            <div>
              <span className="eyebrow-pill">ABOUT DEXTEROUS ENDOSCOPES</span>
              <h1>Rooted in EPFL Research, Guided by Global Surgeons</h1>
              <p className="hero-lead">
                Our interdisciplinary team unites surgical robotics inventors from EPFL’s Laboratory
                of Intelligent Systems, seasoned medtech regulatory leaders, and world-class ENT and
                urology clinicians from CHUV, Oxford, and Cambridge.
              </p>
              <div className="hero-cta-row">
                <Link to="/contact-us" className="btn-primary">
                  Contact us
                  <ArrowRight size={16} />
                </Link>
                <Link to="/careers" className="btn-secondary">
                  Join our team
                </Link>
              </div>
            </div>

            <EpflResearchVisual />
          </div>
        </div>
      </section>

      {/* Filterable Directory */}
      <section className="section-pad section-tint">
        <div className="container">
          <div className="filter-bar">
            {(
              [
                { id: 'all', label: `All (${TEAM_MEMBERS.length})` },
                { id: 'core', label: 'Core Team (4)' },
                { id: 'business', label: 'Business & Regulatory (3)' },
                { id: 'clinical', label: 'Clinical Advisors (4)' },
              ] as { id: TeamFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-pill ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {groupsToRender.map((grp) => {
            const members = visibleMembers.filter((m) => m.group === grp);
            if (members.length === 0) return null;
            return (
              <div key={grp} className="team-group-block">
                <div className="team-group-header">
                  <h2>{GROUP_LABELS[grp]}</h2>
                  <span className="group-count">{members.length} members</span>
                </div>

                <div className="team-grid">
                  {members.map((m) => (
                    <article key={m.id} className="team-card">
                      <div className="team-card-top">
                        <div className="team-monogram" style={{ background: m.accent }}>
                          {m.initials}
                        </div>
                        <div className="team-card-actions">
                          {m.linkedin && (
                            <a
                              href={m.linkedin}
                              target="_blank"
                              rel="noreferrer"
                              className="team-icon-link"
                              aria-label={`${m.name} on LinkedIn`}
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                          <a
                            href={`mailto:${BRAND_CONTACT.email}`}
                            className="team-icon-link"
                            aria-label={`Email Dexterous Endoscopes regarding ${m.name}`}
                          >
                            <Mail size={14} />
                          </a>
                        </div>
                      </div>

                      <h3>{m.name}</h3>
                      <div className="team-role">{m.role}</div>
                      <div className="team-affiliation">{m.affiliation}</div>
                      <p className="team-bio">{m.bio}</p>

                      <div className="team-highlights">
                        {m.highlights.map((h) => (
                          <span key={h} className="team-highlight-tag">
                            {h}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <PartnerMarquee />
      <CtaBanner />
    </>
  );
};
