// src/pages/Pilot.tsx
import React, { useState } from 'react';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

// shortcut: the form opens the visitor's email app instead of posting to a server; add a lead endpoint once pilots start.
export const Pilot: React.FC = () => {
  usePageMeta({
    title: 'Book a pilot visit',
    description: `Book a 30-day pilot for your CA firm. We visit your office in Pune and check one client's audit file with your team. ${site.pilot.price}.`,
  });
  const [sent, setSent] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) || '').trim();
    const body = [
      `Name: ${value('name')}`,
      `Firm: ${value('firm')}`,
      `City: ${value('city')}`,
      `Team size: ${value('team')}`,
      `Phone: ${value('phone')}`,
      `Email: ${value('email')}`,
      '',
      'Audit work we would test it on:',
      value('work') || '(not given)',
    ].join('\n');
    const subject = `Pilot visit request: ${value('firm')}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <>
      <section className="page-head">
        <div className="shell measure">
          <span className="kicker">Book a pilot</span>
          <h1>Bring one audit file. We'll check it with you.</h1>
          <p className="lede">
            Tell us a little about your firm. We'll call to fix a visit, usually within the week if you're in Pune.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell split">
          <form className="form" onSubmit={handleSubmit} aria-describedby="form-note">
            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input id="name" name="name" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="firm">Firm name</label>
                <input id="firm" name="firm" autoComplete="organization" required />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="email">Work email</label>
                <input id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="city">City</label>
                <input id="city" name="city" defaultValue="Pune" autoComplete="address-level2" />
              </div>
              <div className="field">
                <label htmlFor="team">Audit team size</label>
                <select id="team" name="team" defaultValue="2 to 5">
                  <option>Just me</option>
                  <option>2 to 5</option>
                  <option>6 to 15</option>
                  <option>More than 15</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="work">Which audit work would you test it on?</label>
              <textarea
                id="work"
                name="work"
                placeholder="For example: statutory audit of a manufacturing client, vouching purchases and vendor payments."
              />
              <small>Please don't include client names or confidential details here.</small>
            </div>
            <div>
              <button className="btn btn-primary" type="submit">
                Send request
              </button>
            </div>
            {sent && (
              <p className="notice notice-ok" role="status">
                Your email app should now be open with the request filled in. Press send there and we'll call you. If
                nothing opened, email {site.email} or call {site.phoneDisplay}.
              </p>
            )}
            <p id="form-note" className="field" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              This form doesn't store anything on our website. It prepares an email from you to us.
            </p>
          </form>

          <div className="offer">
            <h2 style={{ fontSize: '1.4rem' }}>What the pilot includes</h2>
            <ul className="ticks">
              <li>A visit to your office for setup and training</li>
              <li>One client's audit file, up to {site.pilot.pages} pages</li>
              <li>Tally Day Book and Excel exports prepared for you</li>
              <li>Up to {site.pilot.questions} questions over {site.pilot.days} days</li>
              <li>Hours saved compared with your usual effort on day 30</li>
            </ul>
            <p className="offer-price" style={{ marginTop: 28 }}>
              {site.pilot.price}
              <small>plus {site.pilot.setup} setup. GST extra.</small>
            </p>
            <p className="promise">If it doesn't save your team time, don't continue.</p>
            <p style={{ marginTop: 22, color: 'var(--muted)' }}>
              Prefer to talk? Call <a className="text-link" href={site.phoneHref}>{site.phoneDisplay}</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Pilot;
