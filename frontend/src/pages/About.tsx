// src/pages/About.tsx
import React from 'react';
import { ButtonLink } from '../components/Button';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

export const About: React.FC = () => {
  usePageMeta({
    title: 'About',
    description: `${site.company} is a software company in ${site.city}. We build ${site.product} to help CA firms find and cite audit evidence.`,
  });

  return (
    <>
      <section className="page-head">
        <div className="shell measure">
          <span className="kicker">About {site.company}</span>
          <h1>A small software company in Pune, starting with one job</h1>
          <p className="lede">
            {site.company} builds {site.product}. We started with a simple observation: firms spend hours finding
            facts they already have, spread across a client's documents.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="shell split">
          <div>
            <h2 id="why-title">Why CA firms first</h2>
          </div>
          <div className="measure">
            <p>
              Audit work is document work, and proof is the whole point. An answer is only useful if your team can
              show where it came from. That's the one thing our engine was built to do: answer from the documents,
              and cite the page.
            </p>
            <p style={{ marginTop: 14 }}>
              We're starting in Pune because we can sit with you. A tool for your audit files should be set up by
              someone who understands your process, not by a sign-up form.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="believe-title">
        <div className="shell">
          <div className="section-head">
            <h2 id="believe-title">How we work</h2>
          </div>
          <ul className="ruled">
            <li>
              <h3>Proof before claims</h3>
              <p>Every answer carries a citation. When the file doesn't hold the answer, we say "not found".</p>
            </li>
            <li>
              <h3>Your process, not ours</h3>
              <p>You keep your checklists and working papers. We fit in where the searching happens.</p>
            </li>
            <li>
              <h3>Indian documents, properly</h3>
              <p>Rupees in lakhs, GSTINs, Tally exports, Indian invoice formats. Scanned and Marathi documents are next.</p>
            </li>
            <li>
              <h3>Pay for results</h3>
              <p>A 30-day pilot on one file. If it doesn't save time, you stop.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="contact-title">
        <div className="shell split">
          <div>
            <h2 id="contact-title">Talk to us</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              We reply personally. If you're in Pune, we'll come to you.
            </p>
          </div>
          <ul className="ruled">
            <li>
              <h3>Email</h3>
              <p>
                <a className="text-link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
            </li>
            <li>
              <h3>Phone</h3>
              <p>
                <a className="text-link" href={site.phoneHref}>
                  {site.phoneDisplay}
                </a>
              </p>
            </li>
            <li>
              <h3>LinkedIn</h3>
              <p>
                <a className="text-link" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                  Message us on LinkedIn
                </a>
              </p>
            </li>
          </ul>
        </div>
        <div className="shell" style={{ marginTop: 40 }}>
          <ButtonLink to="/pilot">Book a pilot visit</ButtonLink>
        </div>
      </section>
    </>
  );
};

export default About;
