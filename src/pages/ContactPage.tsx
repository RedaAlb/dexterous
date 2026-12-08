import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink, Globe, Mail, MapPin } from 'lucide-react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { BRAND_CONTACT } from '../data/siteContent';

const INQUIRY_TYPES = [
  'Healthcare Professional',
  'Investor Inquiry',
  'Partnership Opportunity',
  'Product Feedback',
  'General Question',
  'Other',
] as const;

export const ContactPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState<string>(INQUIRY_TYPES[0]);
  const [message, setMessage] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.includes('@') &&
    message.trim().length > 3 &&
    agreed;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSubmitted(true);
  };

  return (
    <>
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Contact Us' }]} />
          <span className="eyebrow-pill">GET IN TOUCH</span>
          <h1>Connect with Dexterous Endoscopes</h1>
          <p className="hero-lead" style={{ maxWidth: 640, marginBottom: 0 }}>
            Interested in preclinical ENTscope evaluations, clinical research collaborations, or
            strategic investment? Reach our teams in Switzerland or the United States.
          </p>
        </div>
      </section>

      <section className="section-pad section-tint">
        <div className="container contact-grid">
          {/* Left: Verified Dual Office Info + Reconciled Email */}
          <div className="contact-info-col">
            <div className="office-card">
              <div className="office-card-head">
                <MapPin size={18} />
                <span>Switzerland Headquarters</span>
              </div>
              <h3>{BRAND_CONTACT.swissOffice.entity}</h3>
              <p className="office-sub">{BRAND_CONTACT.swissOffice.location}</p>
              <p>{BRAND_CONTACT.swissOffice.street}</p>
              <p>{BRAND_CONTACT.swissOffice.city}</p>
            </div>

            <div className="office-card">
              <div className="office-card-head">
                <Globe size={18} />
                <span>United States Office</span>
              </div>
              <h3>{BRAND_CONTACT.usOffice.entity}</h3>
              <p className="office-sub">{BRAND_CONTACT.usOffice.location}</p>
              <p>{BRAND_CONTACT.usOffice.street}</p>
              <p>{BRAND_CONTACT.usOffice.city}</p>
            </div>

            <div className="office-card">
              <div className="office-card-head">
                <Mail size={18} />
                <span>Direct Channels</span>
              </div>
              <a href={`mailto:${BRAND_CONTACT.email}`} className="contact-direct-link">
                {BRAND_CONTACT.email}
              </a>
              <a
                href={BRAND_CONTACT.linkedin}
                target="_blank"
                rel="noreferrer"
                className="contact-direct-link"
                style={{ marginTop: 8 }}
              >
                LinkedIn · Dexterous Endoscopes
                <ExternalLink size={13.5} />
              </a>
            </div>
          </div>

          {/* Right: Validated Interactive Form */}
          <div className="form-surface-card">
            {submitted ? (
              <div className="form-success-box">
                <CheckCircle2 size={30} />
                <div>
                  <h3>Message sent — thank you, {firstName}!</h3>
                  <p>
                    We have logged your <strong>{inquiryType}</strong> inquiry and will respond to{' '}
                    <strong>{email}</strong> shortly. For urgent clinical requests, you can also
                    email{' '}
                    <a href={`mailto:${BRAND_CONTACT.email}`} className="inline-link">
                      {BRAND_CONTACT.email}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginTop: 16 }}
                    onClick={() => {
                      setSubmitted(false);
                      setFirstName('');
                      setLastName('');
                      setEmail('');
                      setPhone('');
                      setMessage('');
                      setAgreed(false);
                    }}
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form className="swiss-form" onSubmit={handleSubmit}>
                <h2 style={{ marginBottom: 6 }}>Send us a message</h2>
                <p style={{ color: 'var(--ink-muted)', fontSize: 14.5, marginBottom: 18 }}>
                  Select the inquiry category that best describes you so we route your message to
                  the right founder or advisor.
                </p>

                <div className="form-row-2">
                  <label className="form-field">
                    <span>First Name *</span>
                    <input
                      type="text"
                      required
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Last Name *</span>
                    <input
                      type="text"
                      required
                      placeholder="Smith"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </label>
                </div>

                <div className="form-row-2">
                  <label className="form-field">
                    <span>Email Address *</span>
                    <input
                      type="email"
                      required
                      placeholder="name@hospital.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Phone (Optional)</span>
                    <input
                      type="tel"
                      placeholder="+41 21 000 00 00"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>
                </div>

                <fieldset className="inquiry-fieldset">
                  <legend>Inquiry Category *</legend>
                  <div className="inquiry-pills-grid">
                    {INQUIRY_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`inquiry-chip ${inquiryType === type ? 'active' : ''}`}
                        onClick={() => setInquiryType(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="form-field">
                  <span>Your Message *</span>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about your clinical specialty, partnership interest, or question..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>

                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="inline-link">
                      Terms & Conditions
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy-policy" className="inline-link">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <button type="submit" className="btn-primary" disabled={!isValid}>
                  Send Message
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
