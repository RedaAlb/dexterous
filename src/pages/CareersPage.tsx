import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu, MapPin, ShieldCheck, Stethoscope, Tablet } from 'lucide-react';
import { PageBreadcrumb } from '../components/SiteLayout';

const TALENT_AREAS = [
  {
    icon: <Cpu size={20} />,
    title: 'Surgical Robotics & Mechanical R&D',
    location: 'Epalinges / Lausanne (CH)',
    desc: 'Variable-stiffness catheter mechanics, precision handle ergonomics, micro-actuation, and manufacturability for sterile surgical instruments.',
  },
  {
    icon: <Tablet size={20} />,
    title: 'Embedded Systems & Tablet Platform',
    location: 'Epalinges / Hybrid',
    desc: 'Low-latency HD endoscopic imaging pipelines, LED driver control, and intuitive standardized tablet visualization software for the OR.',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Quality & Regulatory Affairs (QA/RA)',
    location: 'Switzerland / EU / US',
    desc: 'ISO 13485 quality management, design history files, biocompatibility verification, and FDA 510(k) / EU MDR clinical submissions.',
  },
  {
    icon: <Stethoscope size={20} />,
    title: 'Clinical Engineering & Usability',
    location: 'Lausanne · Clinical Sites',
    desc: 'Partnering directly with ENT surgeons at CHUV and international hospitals to run preclinical cadaver & benchtop usability studies.',
  },
];

export const CareersPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState('Surgical Robotics & Mechanical R&D');
  const [profileUrl, setProfileUrl] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <>
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Careers' }]} />
          <div className="subpage-hero-grid">
            <div>
              <span className="eyebrow-pill">CAREERS AT STARTLAB BIOPÔLE</span>
              <h1>Join Us in Redefining Minimally Invasive Surgery</h1>
              <p className="hero-lead">
                We are building next-generation variable-stiffness endoscopes connected to a
                standardized tablet platform—translating 8+ years of EPFL robotics breakthroughs into
                devices surgeons love using every day.
              </p>
              <div className="hero-micro-note">
                <MapPin size={14} />
                <span>StartLab · Biopôle, Epalinges (Lausanne), Switzerland</span>
              </div>
            </div>

            <div className="clinical-stat-stack">
              <div className="clinical-stat-card">
                <strong>EPFL Spin-Off</strong>
                <span>Deep technical autonomy with direct operating-room impact</span>
              </div>
              <div className="clinical-stat-card">
                <strong>Biopôle Hub</strong>
                <span>Surrounded by Switzerland’s premier Health Valley MedTech ecosystem</span>
              </div>
              <div className="clinical-stat-card">
                <strong>Always Hiring Talent</strong>
                <span>Spontaneous applications from builders & clinical engineers welcome</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Engineering & Clinical Tracks */}
      <section className="section-pad section-tint">
        <div className="container">
          <div className="section-intro-center">
            <span className="eyebrow-pill">WHERE WE GROW</span>
            <h2>Core Disciplines & Spontaneous Applications</h2>
            <p>
              Even when a specific requisition is not listed, we continuously meet exceptional
              robotics engineers, medical software developers, and regulatory specialists.
            </p>
          </div>

          <div className="careers-tracks-grid">
            {TALENT_AREAS.map((area) => (
              <article key={area.title} className="career-track-card">
                <div className="benefit-icon-box">{area.icon}</div>
                <span className="career-loc">{area.location}</span>
                <h3>{area.title}</h3>
                <p>{area.desc}</p>
                <button
                  type="button"
                  className="news-read-link"
                  style={{ background: 'none', border: 'none', padding: 0 }}
                  onClick={() => {
                    setTrack(area.title);
                    document.getElementById('spontaneous-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Express interest
                  <ArrowRight size={14} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Spontaneous Talent Pool Form (Replaces Webflow's "No items found.") */}
      <section id="spontaneous-form" className="section-pad">
        <div className="container narrow-container">
          <div className="form-surface-card">
            <span className="eyebrow-pill">TALENT NETWORK</span>
            <h2>Introduce Yourself</h2>
            <p className="section-lead" style={{ marginBottom: 24 }}>
              Send a spontaneous application directly to our founding team. Tell us what you love
              building and how you’d like to contribute.
            </p>

            {submitted ? (
              <div className="form-success-box">
                <CheckCircle2 size={28} />
                <div>
                  <h3>Application received — thank you, {name}!</h3>
                  <p>
                    Our leadership team reviews spontaneous submissions for{' '}
                    <strong>{track}</strong> regularly and will follow up at{' '}
                    <strong>{email}</strong> if there is a strong fit.
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginTop: 14 }}
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setProfileUrl('');
                      setNote('');
                    }}
                  >
                    Submit another note
                  </button>
                </div>
              </div>
            ) : (
              <form className="swiss-form" onSubmit={handleSubmit}>
                <div className="form-row-2">
                  <label className="form-field">
                    <span>Full Name *</span>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Alex Meyer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Email Address *</span>
                    <input
                      type="email"
                      required
                      placeholder="alex@epfl.ch"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                </div>

                <div className="form-row-2">
                  <label className="form-field">
                    <span>Primary Discipline</span>
                    <select value={track} onChange={(e) => setTrack(e.target.value)}>
                      {TALENT_AREAS.map((a) => (
                        <option key={a.title} value={a.title}>
                          {a.title}
                        </option>
                      ))}
                      <option value="Internship / Master Thesis">Internship / Master Thesis</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="form-field">
                    <span>LinkedIn / Portfolio / Google Scholar</span>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={profileUrl}
                      onChange={(e) => setProfileUrl(e.target.value)}
                    />
                  </label>
                </div>

                <label className="form-field">
                  <span>What excites you about variable-stiffness endoscopy?</span>
                  <textarea
                    rows={4}
                    placeholder="Share your background, projects, or papers..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>

                <button type="submit" className="btn-primary">
                  Send Spontaneous Application
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
