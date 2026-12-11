import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Linkedin } from 'lucide-react';
import { PageBreadcrumb, PartnerStrip } from '../components/SiteLayout';
import { TEAM_COPY, TEAM_MEMBERS, TeamMember } from '../data/siteContent';

type TeamTab = 'all' | 'core' | 'advisory';

const PortraitCard: React.FC<{ member: TeamMember; variant: 'core' | 'advisory' }> = ({
  member,
  variant,
}) => (
  <article className={`portrait-card ${variant === 'core' ? 'is-core' : ''}`}>
    <div className="portrait-frame">
      <img src={member.photo} alt={member.name} />
    </div>

    <div>
      <div className="portrait-head">
        <div>
          <h3>{member.name}</h3>
          <div className="portrait-role">{member.role}</div>
          <span className="portrait-affiliation">{member.affiliation}</span>
        </div>
        <a
          href={member.linkedin}
          target="_blank"
          rel="noreferrer"
          className="portrait-linkedin"
          aria-label={`${member.name} on LinkedIn`}
          title={`${member.name} on LinkedIn`}
        >
          <Linkedin size={15} />
        </a>
      </div>
      <p className="portrait-tagline">{member.tagline}</p>
      <p className="portrait-bio">{member.bio}</p>
    </div>
  </article>
);

export const TeamPage: React.FC = () => {
  const [tab, setTab] = useState<TeamTab>('all');

  const coreMembers = TEAM_MEMBERS.filter((m) => m.group === 'core');
  const advisoryMembers = TEAM_MEMBERS.filter((m) => m.group === 'advisory');

  return (
    <>
      {/* 1. Intro */}
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Team' }]} />
          <div className="page-header-inner">
            <h1>
              About <span className="serif-accent">Dexterous</span> Endoscopes
            </h1>
            <p className="lead" style={{ marginBottom: 28 }}>
              {TEAM_COPY.heroIntro}
            </p>
            <Link to="/contact-us" className="btn-primary">
              <span>Contact us</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Rooted in EPFL Research */}
      <section className="band surface-mist">
        <div className="container editorial-split">
          <figure className="editorial-media photo-figure">
            <div className="photo-frame is-editorial-4-3">
              <img
                src="/assets/photos/epfl-lab.webp"
                alt="EPFL Laboratory of Intelligent Systems in Lausanne, Switzerland"
                loading="lazy"
              />
            </div>
            <figcaption className="photo-caption">
              Laboratory of Intelligent Systems (LIS) at EPFL, Lausanne.
            </figcaption>
          </figure>

          <div className="editorial-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Origin
            </span>
            <h2>
              Rooted in <span className="serif-accent">EPFL</span> Research
            </h2>
            {TEAM_COPY.rootedParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Airy Editorial Portrait Gallery */}
      <section className="band surface-white">
        <div className="container">
          <div className="section-head" style={{ marginBottom: 28 }}>
            <span className="eyebrow">
              <span className="eyebrow-dot is-cobalt" />
              People
            </span>
            <h2>Leadership &amp; clinical advisors</h2>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Filter team members">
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
                className={`filter-pill ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {(tab === 'all' || tab === 'core') && (
            <div className="team-group-block">
              <h3 className="team-group-heading">Core team</h3>
              <div className="team-core-grid">
                {coreMembers.map((m) => (
                  <PortraitCard key={m.id} member={m} variant="core" />
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'advisory') && (
            <div className="team-group-block">
              <h3 className="team-group-heading">Advisory board</h3>
              <div className="team-advisory-grid">
                {advisoryMembers.map((m) => (
                  <PortraitCard key={m.id} member={m} variant="advisory" />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <PartnerStrip surface="mist" />
    </>
  );
};
