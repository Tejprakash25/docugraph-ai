// src/pages/Pricing.tsx
import React from 'react';
import { ButtonLink } from '../components/Button';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

const faqs = [
  {
    q: 'What exactly do we get for the pilot fee?',
    a: `We visit your office, load one client's audit file (up to ${site.pilot.pages} pages, including Tally and Excel exports), train your team and support you for ${site.pilot.days} days. At the end we compare hours with your usual effort on a similar file.`,
  },
  {
    q: 'What if it doesn’t save time?',
    a: 'Then don’t continue. There are no further charges and no contract to cancel. We delete the file’s data within 30 days of your request.',
  },
  {
    q: 'Can an individual practitioner sign up?',
    a: 'Yes, if you run a practice. DocuGraph is sold to firms and practices, not for personal use. Accounts are created by us during setup.',
  },
  {
    q: 'Does client data leave India?',
    a: 'Documents are stored in your firm’s own deployment. In the Pilot and Firm plans, the few passages needed to answer a question are sent to our AI provider, which may process them outside India. The Private plan keeps everything on infrastructure you control.',
  },
  {
    q: 'What happens if we go over the allowance?',
    a: 'We tell you before anything is charged. You can upgrade, or pay for the extra usage at the rate written in your agreement.',
  },
  {
    q: 'Do prices include GST?',
    a: 'No. GST at the applicable rate is added to every invoice.',
  },
];

export const Pricing: React.FC = () => {
  usePageMeta({
    title: 'Pricing',
    description: `Start with a ${site.pilot.price} pilot on one audit file. Continue at ${site.firmPlan.price} a month only if it saves your team time. Introductory pricing for CA firms in Pune.`,
  });

  return (
    <>
      <section className="page-head">
        <div className="shell measure">
          <span className="kicker">Pricing</span>
          <h1>Pay for a result, then decide</h1>
          <p className="lede">
            Introductory prices for our first CA firms in Pune. Every plan includes a separate deployment for your
            firm and citations on every answer.
          </p>
        </div>
      </section>

      <section className="section" aria-label="Plans">
        <div className="shell">
          <div className="plans">
            <article className="plan plan-lead" aria-labelledby="plan-pilot">
              <h2 id="plan-pilot">Pilot</h2>
              <p className="plan-for">Test it on one real audit file.</p>
              <p className="plan-price">{site.pilot.price}</p>
              <p className="plan-tax">
                for {site.pilot.days} days, plus {site.pilot.setup} one-time setup. GST extra.
              </p>
              <ul className="ticks">
                <li>One client's audit file, up to {site.pilot.pages} pages</li>
                <li>Up to {site.pilot.questions} questions</li>
                <li>Tally and Excel exports prepared for you</li>
                <li>Setup and training at your office</li>
                <li>Time saved measured together on day 30</li>
              </ul>
              <p className="promise" style={{ marginTop: 0, marginBottom: 22 }}>
                If it doesn't save your team time, don't continue.
              </p>
              <ButtonLink to="/pilot">Book a pilot visit</ButtonLink>
            </article>

            <article className="plan" aria-labelledby="plan-firm">
              <h2 id="plan-firm">Firm</h2>
              <p className="plan-for">For daily use across your clients.</p>
              <p className="plan-price">{site.firmPlan.price}</p>
              <p className="plan-tax">per month, introductory. GST extra.</p>
              <ul className="ticks">
                <li>Everything in the pilot</li>
                <li>Many client files, up to {site.firmPlan.pages} pages a month</li>
                <li>Up to {site.firmPlan.questions} questions a month</li>
                <li>Daily backups</li>
                <li>Priority support by phone and email</li>
              </ul>
              <ButtonLink to="/pilot" variant="quiet">
                Start with a pilot
              </ButtonLink>
            </article>

            <article className="plan" aria-labelledby="plan-private">
              <h2 id="plan-private">Private</h2>
              <p className="plan-for">When nothing may leave your infrastructure.</p>
              <p className="plan-price">Custom</p>
              <p className="plan-tax">quoted for your volume. GST extra.</p>
              <ul className="ticks">
                <li>Everything in Firm</li>
                <li>Runs on your office server or your own cloud account</li>
                <li>AI model on your hardware, on request</li>
                <li>Custom data agreement</li>
                <li>A named support contact</li>
              </ul>
              <ButtonLink to={`mailto:${site.email}?subject=Private%20plan%20enquiry`} variant="quiet">
                Ask for a quote
              </ButtonLink>
            </article>
          </div>
          <p className="updated" style={{ marginTop: 24 }}>
            Introductory prices apply to early customers and may change for new agreements. The setup fee is not
            refundable once setup has started.
          </p>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="faq-title">
        <div className="shell split">
          <h2 id="faq-title">Questions firms ask</h2>
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Pricing;
