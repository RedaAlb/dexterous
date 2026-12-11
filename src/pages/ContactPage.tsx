import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PageBreadcrumb } from '../components/SiteLayout';
import { BRAND_CONTACT, CONTACT_COPY } from '../data/siteContent';

export const ContactPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<string>(CONTACT_COPY.radioOptions[0]);
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // spam honeypot
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    message.trim().length > 2 &&
    agreed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          role,
          message,
          companyWebsite,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setErrorMsg(
          data.error ||
            'Unable to send your message right now. Please write directly to info@dex-endo.com.'
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(
        'Network error while sending your message. Please write directly to info@dex-endo.com.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Contact us' }]} />
          <div className="page-header-inner">
            <h1>
              Contact <span className="serif-accent">us</span>
            </h1>
            <p className="lead">{CONTACT_COPY.subtitle}</p>
          </div>
        </div>
      </section>

      <section className="band surface-mist">
        <div className="container contact-layout">
          {/* Left: Verbatim Swiss & US Offices + Direct Email */}
          <div className="address-stack">
            <div className="address-block">
              <span className="eyebrow">Switzerland</span>
              {BRAND_CONTACT.swissOffice.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="address-block">
              <span className="eyebrow">United States</span>
              {BRAND_CONTACT.usOffice.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="address-block">
              <span className="eyebrow">Direct</span>
              <p style={{ marginBottom: 12 }}>
                <a href={BRAND_CONTACT.emailHref} className="text-link">
                  <span>{BRAND_CONTACT.emailDisplay}</span>
                </a>
              </p>
              <p>
                <a
                  href={BRAND_CONTACT.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight size={14} />
                </a>
              </p>
            </div>
          </div>

          {/* Right: Production Inquiry Form wired to /api/contact */}
          <div>
            {submitted ? (
              <div className="form-confirm">
                <h3>Thank you, {firstName}.</h3>
                <p>
                  Your inquiry regarding <strong>{role}</strong> has been received. Our team will
                  respond to <strong>{email}</strong> shortly.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: 20 }}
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
            ) : (
              <form className="swiss-form" onSubmit={handleSubmit}>
                <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label>
                    Website
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </label>
                </div>

                <div className="form-grid-2">
                  <label className="field">
                    <span>First Name</span>
                    <input
                      type="text"
                      required
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </label>

                  <label className="field">
                    <span>Last Name</span>
                    <input
                      type="text"
                      required
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </label>
                </div>

                <div className="form-grid-2">
                  <label className="field">
                    <span>Email Address</span>
                    <input
                      type="email"
                      required
                      placeholder="name@hospital.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>

                  <label className="field">
                    <span>Phone number (optional)</span>
                    <input
                      type="tel"
                      placeholder="+41 21 000 00 00"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>
                </div>

                <fieldset className="radio-group">
                  <legend>{CONTACT_COPY.radioLabel}</legend>
                  <div className="radio-pills">
                    {CONTACT_COPY.radioOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`radio-pill ${role === opt ? 'active' : ''}`}
                        onClick={() => setRole(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="field">
                  <span>Message</span>
                  <textarea
                    rows={5}
                    required
                    placeholder="How can we help?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="text-link">
                      terms
                    </Link>
                  </span>
                </label>

                {errorMsg && (
                  <div className="form-alert" role="alert">
                    {errorMsg}{' '}
                    <a href={BRAND_CONTACT.emailHref} className="text-link">
                      {BRAND_CONTACT.emailDisplay}
                    </a>
                  </div>
                )}

                <div>
                  <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
                    <span>{submitting ? 'Sending…' : 'Submit'}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
