import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CtaBanner, PageBreadcrumb, PartnerStrip } from '../components/SiteLayout';
import { TEAM_COPY, TEAM_MEMBERS, TeamMember } from '../data/siteContent';

type TeamTab = 'all' | 'core' | 'advisory';

const PersonCard: React.FC<{ member: TeamMember }> = ({ member }) => (
  <article className="person-card">
    <div className="person-head">
      <img
        src={member.photo}
        alt={member.name}
        className="person-portrait"
      />
      <div className="person-identity">
        <h3>{member.name}</h3>
        <div className="person-role">{member.role}</div>
      </div>
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noreferrer"
          className="person-linkedin"
          aria-label={`${member.name} on LinkedIn`}
          title={`${member.name} on LinkedIn`}
        >
          <span>in</span>
          <ArrowUpRight size={12} />
        </a>
      )}
    </div>
    <p className="person-tagline">{member.tagline}</p>
    <p className="person-bio">{member.bio}</p>
  </article>
);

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
                src="/assets/photos/epfl-lab.webp"
                alt="Variable stiffness endoscope research at EPFL Laboratory of Intelligent Systems"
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
                { id: 'all', label: `All (${TEAM_MEMBERS.length})` },
                { id: 'core', label: `Core team (${coreMembers.length})` },
                { id: 'advisory', label: `Advisory board (${advisoryMembers.length})` },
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
                  <PersonCard key={m.id} member={m} />
                ))}
              </div>
            </>
          )}

          {(tab === 'all' || tab === 'advisory') && (
            <>
              <h2 className="team-section-title">Advisory board</h2>
              <div className="team-grid">
                {advisoryMembers.map((m) => (
                  <PersonCard key={m.id} member={m} />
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
