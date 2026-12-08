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
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.includes('@') &&
    message.trim().length > 2 &&
    agreed;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSubmitted(true);
  };

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Contact us' }]} />
          <div className="page-header-inner">
            <h1>{CONTACT_COPY.heading}</h1>
            <p className="lead">{CONTACT_COPY.subtitle}</p>
          </div>
        </div>
      </section>

      <section className="band band-alabaster">
        <div className="container contact-layout">
          {/* Left: Verbatim Swiss & US Offices + Contact Email */}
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
              <span className="eyebrow">Email</span>
              <p style={{ marginBottom: 14 }}>
                <a href={BRAND_CONTACT.emailHref} className="text-link">
                  {BRAND_CONTACT.emailDisplay}
                </a>
              </p>
              <p>
                <a
                  href={BRAND_CONTACT.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  LinkedIn
                  <ArrowUpRight size={14} />
                </a>
              </p>
            </div>
          </div>

          {/* Right: Clean Verbatim Inquiry Form */}
          <div>
            {submitted ? (
              <div className="form-confirm">
                <h3>Thank you, {firstName}.</h3>
                <p>
                  Your message regarding <strong>{role}</strong> has been prepared for{' '}
                  <strong>{email}</strong>.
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
                <div className="form-grid-2">
                  <label className="field">
                    <span>First Name</span>
                    <input
                      type="text"
                      required
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </label>

                  <label className="field">
                    <span>Last Name</span>
                    <input
                      type="text"
                      required
                      placeholder="Smith"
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
                      placeholder="email@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>

                  <label className="field">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      placeholder="+41 00 00 00"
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
                    placeholder="Your Message"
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

                <div>
                  <button type="submit" className="btn-primary" disabled={!isValid}>
                    Submit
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
