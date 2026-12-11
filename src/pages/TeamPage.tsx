import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Linkedin } from 'lucide-react';
import { CtaBanner, PageBreadcrumb, PartnerStrip } from '../components/SiteLayout';
import { TEAM_COPY, TEAM_MEMBERS, TeamMember } from '../data/siteContent';

type TeamTab = 'all' | 'core' | 'advisory';

const MemberCard: React.FC<{ member: TeamMember }> = ({ member }) => (
  <article className="member-card">
    <div className="member-photo-wrap">
      <img src={member.photo} alt={member.name} loading="lazy" />
    </div>
    <div>
      <div className="member-head">
        <div>
          <h3>{member.name}</h3>
          <div className="member-role">{member.role}</div>
          <span className="member-affiliation">{member.affiliation}</span>
        </div>
        <a
          href={member.linkedin}
          target="_blank"
          rel="noreferrer"
          className="member-linkedin"
          aria-label={`${member.name} on LinkedIn`}
          title={`${member.name} on LinkedIn`}
        >
          <Linkedin size={14} />
        </a>
      </div>
      <p className="member-tagline">{member.tagline}</p>
      <p className="member-bio">{member.bio}</p>
    </div>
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

      {/* 2. Rooted in EPFL Research — Real Laboratory Photo */}
      <section className="band band-paper">
        <div className="container editorial-split">
          <figure className="editorial-media photo-figure">
            <div className="photo-frame">
              <img
                src="/assets/photos/epfl-lab.png"
                alt="EPFL Laboratory of Intelligent Systems in Lausanne, Switzerland"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption">
              Laboratory of Intelligent Systems (LIS) at EPFL, Lausanne.
            </figcaption>
          </figure>

          <div className="editorial-copy">
            <span className="section-label">Origin</span>
            <h2>{TEAM_COPY.rootedHeading}</h2>
            {TEAM_COPY.rootedParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Team & Advisory Directory with Real Portraits & LinkedIn */}
      <section className="band">
        <div className="container">
          <span className="section-label">People</span>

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
              <div className="team-portrait-grid">
                {coreMembers.map((m) => (
                  <MemberCard key={m.id} member={m} />
                ))}
              </div>
            </>
          )}

          {(tab === 'all' || tab === 'advisory') && (
            <>
              <h2 className="team-section-title">Advisory board</h2>
              <div className="team-portrait-grid">
                {advisoryMembers.map((m) => (
                  <MemberCard key={m.id} member={m} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <PartnerStrip />
      <CtaBanner variant="paper" />
    </>
  );
};
